import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { MoonStar, UserCircle2 } from 'lucide-react'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const navItems = [
    { path: '/dashboard', label: 'Beranda' },
    { path: '/pilih-surah', label: 'Murojaah' },
    { path: '/statistik', label: 'Statistik' },
    { path: '/riwayat', label: 'Riwayat' },
  ]

  return (
    <nav className="bg-emerald-900 text-parchment-50 sticky top-0 z-40 shadow-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          <Link to="/dashboard" className="flex items-center gap-2.5 group">
            <MoonStar className="w-8 h-8 text-gold-200 group-hover:text-gold-300 transition-colors" />
            <h1 className="font-display text-lg font-semibold tracking-tight">
              Murojaah
            </h1>
          </Link>

          {user && (
            <div className="hidden sm:flex items-center gap-1">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    location.pathname === item.path
                      ? 'bg-emerald-800 text-gold-200'
                      : 'text-parchment-100/80 hover:bg-emerald-800/50 hover:text-parchment-50'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          )}

          {user && (
            <div className="flex items-center gap-3">
              <UserCircle2 className="w-8 h-8 text-gold-200" />
              <span className="hidden sm:block text-sm text-parchment-100/70">
                {user.name}
              </span>
              <button
                onClick={handleLogout}
                className="text-sm font-medium px-3 py-1.5 rounded-md border border-gold-400/40 text-gold-200 hover:bg-emerald-800/50 transition-colors"
              >
                Keluar
              </button>
            </div>
          )}
        </div>

        {user && (
          <div className="sm:hidden flex items-center gap-1 pb-3 -mt-1 overflow-x-auto">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`px-3 py-1.5 rounded-md text-sm font-medium whitespace-nowrap transition-colors ${
                  location.pathname === item.path
                    ? 'bg-emerald-800 text-gold-200'
                    : 'text-parchment-100/80'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </nav>
  )
}
