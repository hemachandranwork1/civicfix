import { NavLink, useNavigate } from 'react-router-dom'
import { LayoutDashboard, FileText, LogOut, Zap } from 'lucide-react'

const links = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/issues', icon: FileText, label: 'Issues' }
]

export default function Sidebar() {
  const navigate = useNavigate()
  const logout = () => { localStorage.removeItem('adminToken'); navigate('/login') }

  return (
    <aside className="w-60 flex flex-col glass border-r border-white/5 shrink-0">
      <div className="p-6 border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#00D4FF] to-[#00FF88] flex items-center justify-center">
            <Zap size={16} className="text-civic-900" />
          </div>
          <div>
            <p className="font-semibold text-sm text-white">CivicFix</p>
            <p className="text-xs text-civic-muted">Admin Portal</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${isActive
                ? 'bg-[#00D4FF]/10 text-[#00D4FF] border border-[#00D4FF]/20'
                : 'text-civic-muted hover:text-white hover:bg-white/5'
              }`
            }
          >
            <Icon size={16} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-white/5">
        <button
          onClick={logout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-civic-muted hover:text-red-400 hover:bg-red-400/5 w-full transition-all"
        >
          <LogOut size={16} />
          Logout
        </button>
      </div>
    </aside>
  )
}
