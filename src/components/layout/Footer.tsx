import { Link } from 'react-router'

// TODO(Decisions/BBBNP): confirm final URLs for the policy pages.
export default function Footer() {
  const item = 'px-3 py-1 text-[15px] text-ink hover:text-navy hover:underline'
  return (
    <footer className="mx-auto mt-16 w-full max-w-[1440px] px-4 sm:px-6">
      <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-2 border-t border-sand py-8 md:gap-x-20">
        <a className={item} href="https://bbbprograms.org/" target="_blank" rel="noreferrer">BBB National Programs Home</a>
        <Link className={item} to="/account/billing">Subscription</Link>
        <Link className={item} to="/help">Help</Link>
        <a className={item} href="https://bbbprograms.org/privacy-policy" target="_blank" rel="noreferrer">Privacy Policy</a>
        <a className={item} href="https://bbbprograms.org/terms-of-use" target="_blank" rel="noreferrer">Terms of Use</a>
      </div>
    </footer>
  )
}
