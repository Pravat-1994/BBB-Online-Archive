// Cross-platform zip helper used by the build/package scripts.
// Uses `zip` when it exists (macOS/Linux); on Windows falls back to the built-in
// bsdtar (C:\Windows\System32\tar.exe), which can write .zip files with -a.
//
//   node scripts/zip.mjs deploy  -> dist/*            => deployPackage.zip
//   node scripts/zip.mjs devdeploy -> dist/*          => devDeploy.zip
//   node scripts/zip.mjs source  -> project source    => sourcePackage.zip
import { spawnSync } from 'node:child_process'
import { existsSync, readdirSync, rmSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const kind = process.argv[2] ?? 'deploy'

const SOURCE_EXCLUDES = ['node_modules', 'dist', '*.zip', '.env.localdevelopment.local', '*.log']

function hasZip() {
  const r = spawnSync(process.platform === 'win32' ? 'where' : 'which', ['zip'], { stdio: 'ignore' })
  return r.status === 0
}

function run(cmd, args, cwd) {
  const r = spawnSync(cmd, args, { cwd, stdio: 'inherit' })
  if (r.status !== 0) {
    console.error(`Packaging failed: ${cmd} ${args.join(' ')}`)
    process.exit(r.status ?? 1)
  }
}

function zipDir(cwd, outFile, excludes = []) {
  if (existsSync(outFile)) rmSync(outFile)
  // List top-level entries explicitly so zip paths have no "./" prefix
  // (same layout as the template's `zip -r ../deployPackage.zip *`).
  const isExcluded = (name) => excludes.some((x) => (x.startsWith('*') ? name.endsWith(x.slice(1)) : name === x))
  const top = readdirSync(cwd).filter((e) => !isExcluded(e))
  if (hasZip()) {
    const ex = excludes.flatMap((e) => ['-x', e.includes('*') ? e : `${e}/*`])
    run('zip', ['-rq', outFile, ...top, ...ex], cwd)
  } else {
    const tar = process.platform === 'win32' ? 'C:\\Windows\\System32\\tar.exe' : 'tar'
    const ex = excludes.flatMap((e) => ['--exclude', e])
    run(tar, ['-a', '-c', '-f', outFile, ...ex, ...top], cwd)
  }
  console.log(`${path.basename(outFile)} is ready.`)
}

if (kind === 'deploy' || kind === 'devdeploy') {
  const dist = path.join(root, 'dist')
  if (!existsSync(dist)) {
    console.error('dist/ not found - run the vite build first.')
    process.exit(1)
  }
  const name = kind === 'deploy' ? 'deployPackage.zip' : 'devDeploy.zip'
  zipDir(dist, path.join(root, name))
  if (kind === 'deploy') console.log('Upload deployPackage.zip to Decisions and use the deploy action.')
} else if (kind === 'source') {
  zipDir(root, path.join(root, 'sourcePackage.zip'), SOURCE_EXCLUDES)
} else {
  console.error(`Unknown package kind "${kind}". Use deploy, devdeploy or source.`)
  process.exit(1)
}
