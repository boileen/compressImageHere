import { Link, NavLink } from 'react-router-dom'
import logo from '../../assets/compress-image-here-logo.png'

export const NAV_LINKS = [
  { to: '/', label: 'Resize', end: true },
  { to: '/crop-image', label: 'Crop' },
  { to: '/compress', label: 'Compress' },
  { to: '/passport-size', label: 'Passport / Visa' },
  { to: '/convert', label: 'Convert' },
]

function Logo() {
  return (
    <Link to="/" className="flex min-w-0 shrink-0 items-center" aria-label="compressImageHere home">
      <img src={logo} alt="" className="h-auto w-[190px] max-w-[55vw] sm:w-[220px]" />
    </Link>
  )
}

function NavItems({ mobile = false }) {
  return (
    <>
      {NAV_LINKS.map(({ to, label, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            [
              'whitespace-nowrap rounded-control px-3.5 py-1.5 font-label-md transition-colors',
              isActive
                ? 'bg-primary-hover text-on-primary shadow-sm'
                : 'text-text-muted hover:bg-surface-muted hover:text-text',
              mobile ? 'text-[12px]' : '',
            ]
              .filter(Boolean)
              .join(' ')
          }
        >
          {label}
        </NavLink>
      ))}
      <a href="/blog/" className={`whitespace-nowrap rounded-control px-3.5 py-1.5 font-label-md text-text-muted transition-colors hover:bg-surface-muted hover:text-text ${mobile ? 'text-[12px]' : ''}`}>Guides</a>
    </>
  )
}

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-surface/95 shadow-[0_1px_8px_rgba(24,24,27,0.04)] backdrop-blur">
      <div className="flex h-16 w-full items-center justify-between gap-space-md px-margin-mobile md:px-margin">
        <Logo />

        <nav aria-label="Main navigation" className="hidden items-center gap-space-xs lg:flex">
          <NavItems />
        </nav>

      </div>

      <nav
        aria-label="Mobile navigation"
        className="flex gap-space-xs overflow-x-auto border-t border-border px-margin-mobile py-2 lg:hidden"
      >
        <NavItems mobile />
      </nav>
    </header>
  )
}
