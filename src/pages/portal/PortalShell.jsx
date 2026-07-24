import { LogOut } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

export default function PortalShell({ title, subtitle, children }) {
  const { user, logout } = useAuth()
  return (
    <div className="min-h-screen bg-surface">
      <header className="bg-panel border-b border-black/10 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-brand-600 to-brand-700 rounded-lg flex items-center justify-center text-white font-bold">E</div>
            <div>
              <h1 className="font-display font-bold text-lg leading-tight">{title}</h1>
              {subtitle && <p className="text-xs text-ink/50">{subtitle}</p>}
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold">{user?.fullName || user?.username}</p>
              <p className="text-xs text-ink/50">{user?.role}</p>
            </div>
            <button onClick={logout} className="btn-ghost text-rust"><LogOut size={18} /></button>
          </div>
        </div>
      </header>
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6">{children}</main>
    </div>
  )
}
