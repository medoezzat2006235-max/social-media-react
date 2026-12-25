import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Avatar from './Avatar'

const linkClass = ({ isActive }) =>
  `rounded-lg px-3 py-2 text-sm font-medium transition ${
    isActive ? 'bg-brand-50 text-brand-600' : 'text-slate-600 hover:bg-slate-100'
  }`

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex max-w-4xl items-center justify-between gap-2 px-4 py-3">
        <Link to="/" className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-500 text-sm text-white">
            R
          </span>
          <span className="hidden sm:inline">Route Posts</span>
        </Link>

        <div className="flex items-center gap-1">
          <NavLink to="/" end className={linkClass}>
            Home
          </NavLink>
          <NavLink to="/profile" className={linkClass}>
            Profile
          </NavLink>
          <NavLink to="/change-password" className={linkClass}>
            Password
          </NavLink>
        </div>

        <div className="flex items-center gap-3">
          <Link to="/profile" className="hidden items-center gap-2 sm:flex" title={user?.name}>
            <Avatar user={user} size="sm" />
            <span className="max-w-32 truncate text-sm font-medium">{user?.name}</span>
          </Link>
          <button type="button" onClick={handleLogout} className="btn-ghost px-3 py-2">
            Logout
          </button>
        </div>
      </nav>
    </header>
  )
}
