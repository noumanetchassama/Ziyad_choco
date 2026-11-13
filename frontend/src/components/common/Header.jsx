import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Menu, MessageCircle, X } from 'lucide-react'
import { useSettings } from '../../context/SettingsContext'
import { whatsappLink } from '../../utils/format'

const NAV = [
  { to: '/', label: 'Accueil' },
  { to: '/boutique', label: 'Boutique' },
  { to: '/categories', label: 'Catégories' },
  { to: '/a-propos', label: 'À propos' },
  { to: '/contact', label: 'Contact' },
]

export default function Header() {
  const { get, loading } = useSettings()
  const [open, setOpen] = useState(false)

  const storeName = get('store_name', 'Ziyad_Choco Shop')
  const logo = get('logo')
  const whatsapp = get('whatsapp_number')

  return (
    <header className="sticky top-0 z-40 border-b border-beige/30 bg-cream/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          {logo ? (
            <img src={logo} alt={storeName} className="h-10 w-auto object-contain" />
          ) : (
            <span className="font-display text-2xl font-semibold tracking-tight text-cocoa">
              Ziyad<span className="text-gold">_Choco</span>{' '}
              <span className="text-sm font-body font-light uppercase tracking-widest text-ink/60">shop</span>
            </span>
          )}
        </Link>

        {/* Nav desktop */}
        <nav className="hidden items-center gap-7 lg:flex">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `text-sm font-medium tracking-wide transition-colors ${
                  isActive ? 'text-cocoa' : 'text-ink/70 hover:text-cocoa'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {!loading && whatsapp && (
            <a
              href={whatsappLink(whatsapp)}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-2 rounded-full bg-[#25D366] px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90 sm:flex"
            >
              <MessageCircle size={16} />
              WhatsApp
            </a>
          )}
          <button
            onClick={() => setOpen(!open)}
            className="rounded-lg p-2 text-cocoa lg:hidden"
            aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Menu mobile */}
      {open && (
        <nav className="animate-fade-in border-t border-beige/30 bg-cream px-4 pb-4 lg:hidden">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `block py-3 text-base font-medium ${isActive ? 'text-cocoa' : 'text-ink/70'}`
              }
            >
              {item.label}
            </NavLink>
          ))}
          {whatsapp && (
            <a
              href={whatsappLink(whatsapp)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-4 py-2.5 text-sm font-medium text-white"
            >
              <MessageCircle size={16} /> Commander sur WhatsApp
            </a>
          )}
        </nav>
      )}
    </header>
  )
}
