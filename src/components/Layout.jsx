import { NavLink, Outlet } from 'react-router'
import { useAuth } from '../auth/AuthContext.jsx'
import { Wordmark } from './ui.jsx'

const links = [
  { to: '/', label: 'İlanlar' },
  { to: '/ilanlarim', label: 'İlanlarım' },
  { to: '/profil', label: 'Profil' },
]

const linkClass = ({ isActive }) =>
  `flex min-h-12 flex-1 items-center justify-center px-3 font-medium md:min-h-11 md:flex-none md:justify-start md:rounded-md ${
    isActive ? 'text-accent md:bg-field' : 'text-mute hover:text-ink'
  }`

/** Bilgisayarda solda sabit menü, dar ekranda altta sekme çubuğu. */
export default function Layout() {
  const { profile } = useAuth()
  return (
    <div className="min-h-dvh pb-20 md:grid md:grid-cols-[15rem_1fr] md:pb-0">
      <aside className="border-b border-line px-4 py-3 md:sticky md:top-0 md:flex md:h-dvh md:flex-col md:border-r md:border-b-0 md:bg-panel md:py-6">
        <div className="md:px-3">
          <Wordmark />
        </div>
        <nav
          aria-label="Ana menü"
          className="fixed inset-x-0 bottom-0 z-10 flex border-t border-line bg-panel pb-[env(safe-area-inset-bottom)] md:static md:mt-8 md:flex-col md:gap-1 md:border-0 md:pb-0"
        >
          {links.map(({ to, label }) => (
            <NavLink key={to} to={to} end className={linkClass}>
              {label}
            </NavLink>
          ))}
        </nav>
        <p className="mt-auto hidden truncate px-3 text-sm text-mute md:block">{profile.username}</p>
      </aside>
      <main className="w-full max-w-6xl px-4 py-6 md:px-10 md:py-10">
        <Outlet />
      </main>
    </div>
  )
}
