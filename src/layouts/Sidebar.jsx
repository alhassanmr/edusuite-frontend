import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, Users, BookOpen, Calendar, DollarSign,
  FileText, Bell, Settings, LogOut, Menu, X, GraduationCap, UserPlus
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Sidebar() {
  const { user, logout, school } = useAuth()
  const [open, setOpen] = useState(false)
  const location = useLocation()

  const menuItems = [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/students', label: 'Students', icon: Users },
    { path: '/teachers', label: 'Teachers', icon: GraduationCap },
    { path: '/parents', label: 'Parents', icon: Users },
    { path: '/classes', label: 'Classes', icon: BookOpen },
    { path: '/attendance', label: 'Attendance', icon: Calendar },
    { path: '/fees', label: 'Fees & Billing', icon: DollarSign },
    { path: '/exams', label: 'Exams & Results', icon: FileText },
    { path: '/notices', label: 'Notices', icon: Bell },
    { path: '/timetable', label: 'Timetable', icon: Calendar },
    { path: '/users', label: 'Portal Users', icon: UserPlus },
    { path: '/settings', label: 'Settings', icon: Settings },
  ]

  const isActive = (path) => location.pathname === path

  const NavItems = () => (
    <>
      {menuItems.map((item) => {
        const Icon = item.icon
        return (
          <Link
            key={item.path}
            to={item.path}
            onClick={() => setOpen(false)}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              isActive(item.path)
                ? 'bg-brand-600 text-white'
                : 'text-ink/70 hover:bg-black/5'
            }`}
          >
            <Icon size={20} />
            <span className="text-sm font-medium">{item.label}</span>
          </Link>
        )
      })}
    </>
  )

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setOpen(!open)}
        className="md:hidden fixed top-4 left-4 z-40 p-2 hover:bg-black/5 rounded-lg"
      >
        {open ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Sidebar */}
      <div
        className={`fixed md:relative top-0 left-0 h-screen w-64 bg-panel border-r border-black/10 flex flex-col transition-transform md:translate-x-0 z-30 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand */}
        <div className="p-6 border-b border-black/10">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 bg-gradient-to-br from-brand-600 to-brand-700 rounded-lg flex items-center justify-center text-white font-bold">
              E
            </div>
            <div>
              <h1 className="text-lg font-display font-bold text-ink">EduSuite</h1>
              <p className="text-xs text-ink/50">{school?.name || 'School'}</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-4 space-y-1">
          <NavItems />
        </nav>

        {/* User & Logout */}
        <div className="p-4 border-t border-black/10 space-y-3">
          <div className="px-4 py-3 bg-brand-50 rounded-lg">
            <p className="text-xs text-ink/60 uppercase tracking-wide font-semibold">Logged in as</p>
            <p className="text-sm font-semibold text-ink mt-1">{user?.fullName || user?.username}</p>
            <p className="text-xs text-ink/50">{user?.role}</p>
          </div>
          <button
            onClick={() => {
              logout()
              setOpen(false)
            }}
            className="w-full btn-ghost text-rust justify-start"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </div>

      {/* Overlay */}
      {open && (
        <div
          className="fixed inset-0 bg-black/20 md:hidden z-20"
          onClick={() => setOpen(false)}
        />
      )}
    </>
  )
}
