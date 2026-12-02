import { Link } from 'react-router-dom'
import { NAV_LINKS } from './Navbar.jsx'
import logo from '../../assets/compress-image-here-logo.png'

export default function Footer() {
  return (
    <footer
      id="privacy"
      className="border-t border-border bg-surface px-margin-mobile py-6 md:px-margin"
    >
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-space-md md:flex-row">
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center md:justify-start md:text-left">
          <img src={logo} alt="compressImageHere" className="h-auto w-[155px]" />
          <span className="font-body-sm text-text-muted">
            © 2026 compressImageHere. 100% client-side privacy verified.
          </span>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center justify-center gap-space-md">
          {NAV_LINKS.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              className="font-label-md text-text-muted transition-colors hover:text-primary"
            >
              {label}
            </Link>
          ))}
          <a href="/blog/" className="font-label-md text-text-muted transition-colors hover:text-primary">Guides</a>
          <a href="#privacy" className="font-label-md text-text-muted transition-colors hover:text-primary">
            Privacy Guarantee
          </a>
        </nav>
      </div>
    </footer>
  )
}
