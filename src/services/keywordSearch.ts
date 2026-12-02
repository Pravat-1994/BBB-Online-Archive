// Keyword query parser + matcher for the sample-data search.
// Supports the operators advertised on the Keyword Search page:
//   AND (or a space), OR, NOT (also "w/o" and "AND NOT"), W/S (same sentence),
//   "quoted phrases", parentheses and a trailing * wildcard (advertis*).
//
// TODO(Decisions): once search runs server-side, keep this file only for
// `extractTerms` (used to highlight matched words in the UI).

type Node =
  | { kind: 'term'; value: string; phrase: boolean }
  | { kind: 'and'; left: Node; right: Node }
  | { kind: 'or'; left: Node; right: Node }
  | { kind: 'not'; node: Node }
  | { kind: 'ws'; left: Node; right: Node }

type Tok = { t: 'word' | 'phrase' | 'and' | 'or' | 'not' | 'ws' | 'lp' | 'rp'; v: string }

function tokenize(input: string): Tok[] {
  const out: Tok[] = []
  const re = /"([^"]*)"?|\(|\)|[^\s()"]+/g
  let m: RegExpExecArray | null
  while ((m = re.exec(input))) {
    const raw = m[0]
    if (raw.startsWith('"')) {
      const v = (m[1] ?? '').trim()
      if (v) out.push({ t: 'phrase', v: v.toLowerCase() })
      continue
    }
    if (raw === '(') { out.push({ t: 'lp', v: raw }); continue }
    if (raw === ')') { out.push({ t: 'rp', v: raw }); continue }
    const up = raw.toUpperCase()
    if (up === 'AND' || up === '&') out.push({ t: 'and', v: up })
    else if (up === 'OR' || up === '|') out.push({ t: 'or', v: up })
    else if (up === 'NOT' || up === 'W/O' || up === '-') out.push({ t: 'not', v: up })
    else if (up === 'W/S') out.push({ t: 'ws', v: up })
    else out.push({ t: 'word', v: raw.toLowerCase().replace(/[^\p{L}\p{N}*'&-]/gu, '') })
  }
  return out.filter((t) => !(t.t === 'word' && !t.v))
}

class Parser {
  private i = 0
  private toks: Tok[]
  constructor(toks: Tok[]) {
    this.toks = toks
  }
  private peek() { return this.toks[this.i] }
  private next() { return this.toks[this.i++] }

  parse(): Node | null {
    if (!this.toks.length) return null
    return this.or()
  }
  private or(): Node | null {
    let left = this.and()
    while (this.peek()?.t === 'or') {
      this.next()
      const right = this.and()
      if (left && right) left = { kind: 'or', left, right }
      else left = left ?? right
    }
    return left
  }
  private and(): Node | null {
    let left = this.unary()
    for (;;) {
      const p = this.peek()
      if (!p || p.t === 'or' || p.t === 'rp') break
      let ws = false
      if (p.t === 'and') this.next()
      else if (p.t === 'ws') { this.next(); ws = true }
      const right = this.unary()
      if (!right) break
      left = left ? (ws ? { kind: 'ws', left, right } : { kind: 'and', left, right }) : right
    }
    return left
  }
  private unary(): Node | null {
    const p = this.peek()
    if (!p) return null
    if (p.t === 'not') {
      this.next()
      const n = this.unary()
      return n ? { kind: 'not', node: n } : null
    }
    if (p.t === 'lp') {
      this.next()
      const n = this.or()
      if (this.peek()?.t === 'rp') this.next()
      return n
    }
    if (p.t === 'word' || p.t === 'phrase') {
      this.next()
      return { kind: 'term', value: p.v, phrase: p.t === 'phrase' }
    }
    // Stray operator: skip it.
    this.next()
    return this.unary()
  }
}

function escapeRe(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function termRegex(term: string, flags = 'gi'): RegExp {
  const wildcard = term.endsWith('*')
  const body = escapeRe(wildcard ? term.slice(0, -1) : term).replace(/\s+/g, '\\s+')
  return new RegExp(`\\b${body}${wildcard ? '[\\p{L}\\p{N}]*' : '\\b'}`, flags.includes('u') ? flags : flags + 'u')
}

export interface CompiledQuery {
  matches: (text: string) => boolean
  terms: string[]
}

function collectTerms(n: Node | null, out: string[], negated = false) {
  if (!n) return
  if (n.kind === 'term') { if (!negated) out.push(n.value); return }
  if (n.kind === 'not') { collectTerms(n.node, out, !negated); return }
  collectTerms(n.left, out, negated)
  collectTerms(n.right, out, negated)
}

function evalNode(n: Node, text: string, sentences: () => string[]): boolean {
  switch (n.kind) {
    case 'term': return termRegex(n.value, 'i').test(text)
    case 'and': return evalNode(n.left, text, sentences) && evalNode(n.right, text, sentences)
    case 'or': return evalNode(n.left, text, sentences) || evalNode(n.right, text, sentences)
    case 'not': return !evalNode(n.node, text, sentences)
    case 'ws': return sentences().some((s) => evalNode(n.left, s, () => [s]) && evalNode(n.right, s, () => [s]))
  }
}

export function compileQuery(q: string): CompiledQuery | null {
  const tree = new Parser(tokenize(q)).parse()
  if (!tree) return null
  const terms: string[] = []
  collectTerms(tree, terms)
  return {
    terms: [...new Set(terms)],
    matches: (text: string) => {
      let cache: string[] | null = null
      return evalNode(tree, text, () => (cache ??= text.split(/(?<=[.!?])\s+/)))
    },
  }
}

/** Positive terms in a query (for highlighting). */
export function extractTerms(q: string): string[] {
  return compileQuery(q)?.terms ?? []
}

export function countMatches(text: string, terms: string[]): number {
  let n = 0
  for (const t of terms) n += text.match(termRegex(t))?.length ?? 0
  return n
}

/** Short excerpt around the first matched term, with ellipses. */
export function excerpt(text: string, terms: string[], size = 320): string | undefined {
  let first = -1
  for (const t of terms) {
    const m = termRegex(t, 'i').exec(text)
    if (m && (first === -1 || m.index < first)) first = m.index
  }
  if (first === -1) return undefined
  let start = Math.max(0, first - 90)
  // Begin on a word boundary so the excerpt never starts mid-word.
  if (start > 0) {
    const space = text.indexOf(' ', start)
    if (space !== -1 && space < first) start = space + 1
  }
  const s = text.slice(start, start + size).replace(/\s+\S*$/, '')
  return `${start > 0 ? '… ' : ''}${s}${start + size < text.length ? ' …' : ''}`
}
