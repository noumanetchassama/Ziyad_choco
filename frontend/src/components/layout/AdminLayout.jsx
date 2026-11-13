import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { FolderTree, LayoutDashboard, LogOut, Menu, Package, Settings as SettingsIcon, X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useSettings } from '../../context/SettingsContext'

const NAV = [
  { to: '/admin', label: 'Tableau de bord', icon: LayoutDashboard, end: true },
  { to: '/admin/produits', label: 'Produits', icon: Package },
  { to: '/admin/categories', label: 'Catégories', icon: FolderTree },
  { to: '/admin/parametres', label: 'Paramètres', icon: SettingsIcon },
]

export default function AdminLayout() {
  const { admin, logout } = useAuth()
  const { get } = useSettings()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const handleLogout = async () => {
    await logout()
    navigate('/admin/connexion')
  }

  const storeName = get('store_name', 'Ziyad_Choco Shop')

  return (
    <div className="flex min-h-screen bg-cream">
      {/* Sidebar desktop */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-beige/40 bg-white lg:flex">
        <div className="border-b border-beige/40 p-5">
          <p className="font-display text-lg font-semibold text-cocoa">{storeName}</p>
          <p className="mt-0.5 text-xs uppercase tracking-widest text-ink/40">Administration</p>
        </div>
        <nav className="flex-1 space-y-1 p-4">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
                  isActive ? 'bg-cocoa text-cream' : 'text-ink/70 hover:bg-sand hover:text-cocoa'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-beige/40 p-4">
          <p className="truncate text-sm text-ink/70">{admin?.name}</p>
          <p className="truncate text-xs text-ink/40">{admin?.email}</p>
          <button
            onClick={handleLogout}
            className="mt-3 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-700 transition-colors hover:bg-red-50"
          >
            <LogOut size={16} /> Déconnexion
          </button>
        </div>
      </aside>

      {/* Contenu */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Barre mobile */}
        <div className="flex items-center justify-between border-b border-beige/40 bg-white px-4 py-3 lg:hidden">
          <p className="font-display font-semibold text-cocoa">{storeName} — Admin</p>
          <button onClick={() => setOpen(!open)} className="rounded-lg p-2 text-cocoa" aria-label="Menu">
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
        {open && (
          <nav className="animate-fade-in border-b border-beige/40 bg-white px-4 py-3 lg:hidden">
            {NAV.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${
                    isActive ? 'bg-cocoa text-cream' : 'text-ink/70'
                  }`
                }
              >
                <Icon size={18} />
                {label}
              </NavLink>
            ))}
            <button
              onClick={handleLogout}
              className="mt-2 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-red-700"
            >
              <LogOut size={18} /> Déconnexion
            </button>
          </nav>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
