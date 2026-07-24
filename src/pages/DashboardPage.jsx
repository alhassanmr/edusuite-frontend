import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import MainLayout from '../layouts/MainLayout'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import {
  Users, GraduationCap, BookOpen, Calendar, DollarSign, AlertCircle, TrendingUp
} from 'lucide-react'

export default function DashboardPage() {
  const { school } = useAuth()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/dashboard/stats')
        setStats(res.data)
      } catch (err) {
        console.error('Failed to fetch stats:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchStats()
  }, [])

  const StatCard = ({ icon: Icon, label, value, color = 'brand' }) => (
    <div className="card p-6 flex gap-4">
      <div className={`w-14 h-14 rounded-lg bg-${color}-50 flex items-center justify-center flex-shrink-0`}>
        <Icon className={`text-${color}-600`} size={28} />
      </div>
      <div>
        <p className="text-sm text-ink/60 font-medium">{label}</p>
        <p className="text-3xl font-display font-bold text-ink mt-1">
          {loading ? '—' : value}
        </p>
      </div>
    </div>
  )

  const QuickActionLink = ({ to, icon: Icon, label, color = 'brand' }) => (
    <Link
      to={to}
      className={`card p-6 flex flex-col items-center text-center gap-3 hover:shadow-lg hover:scale-105 transition-all`}
    >
      <div className={`w-12 h-12 rounded-lg bg-${color}-50 flex items-center justify-center`}>
        <Icon className={`text-${color}-600`} size={24} />
      </div>
      <p className="font-medium text-sm">{label}</p>
    </Link>
  )

  return (
    <MainLayout title="Dashboard" subtitle={`Welcome to ${school?.name}`}>
      <div className="space-y-8">
        {/* School Info Card */}
        <div className="card p-8 border-l-4 border-brand-600">
          <div className="flex items-start justify-between gap-6">
            <div>
              <h2 className="text-2xl font-display font-bold text-ink">{school?.name}</h2>
              <p className="text-ink/60 mt-2">Slug: <span className="font-mono text-sm">{school?.slug}</span></p>
              {school?.address && (
                <p className="text-ink/60 text-sm mt-3">
                  📍 {school.address} {school.city && `, ${school.city}`}
                </p>
              )}
            </div>
            <div className="text-right">
              <p className="text-xs uppercase tracking-wide text-ink/50 font-semibold">Status</p>
              <span className="badge bg-leaf/20 text-leaf mt-1">Active</span>
            </div>
          </div>
        </div>

        {/* Key Metrics */}
        <div>
          <h3 className="text-lg font-display font-bold text-ink mb-4">Key Metrics</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              icon={Users}
              label="Total Students"
              value={stats?.totalStudents || 0}
              color="brand"
            />
            <StatCard
              icon={GraduationCap}
              label="Total Teachers"
              value={stats?.totalTeachers || 0}
              color="gold"
            />
            <StatCard
              icon={BookOpen}
              label="Classes"
              value={stats?.totalClasses || 0}
              color="leaf"
            />
            <StatCard
              icon={Calendar}
              label="Today's Attendance"
              value={`${Math.round(stats?.todayAttendancePercent || 0)}%`}
              color="brand"
            />
          </div>
        </div>

        {/* Financial Overview */}
        <div>
          <h3 className="text-lg font-display font-bold text-ink mb-4">Financial Overview</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="card p-6 border-l-4 border-leaf">
              <div className="flex items-center gap-3 mb-2">
                <DollarSign size={20} className="text-leaf" />
                <p className="text-sm text-ink/60">Fees Collected (This Term)</p>
              </div>
              <p className="text-3xl font-display font-bold text-ink">
                {loading ? '—' : `₵${(stats?.feesCollectedThisTerm || 0).toLocaleString()}`}
              </p>
            </div>

            <div className="card p-6 border-l-4 border-rust">
              <div className="flex items-center gap-3 mb-2">
                <AlertCircle size={20} className="text-rust" />
                <p className="text-sm text-ink/60">Outstanding Fees</p>
              </div>
              <p className="text-3xl font-display font-bold text-ink">
                {loading ? '—' : `₵${(stats?.feesOutstanding || 0).toLocaleString()}`}
              </p>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div>
          <h3 className="text-lg font-display font-bold text-ink mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <QuickActionLink to="/students" icon={Users} label="Add Student" color="brand" />
            <QuickActionLink to="/teachers" icon={GraduationCap} label="Add Teacher" color="gold" />
            <QuickActionLink to="/attendance" icon={Calendar} label="Mark Attendance" color="leaf" />
            <QuickActionLink to="/fees" icon={DollarSign} label="Invoice Fees" color="rust" />
          </div>
        </div>

        {/* Notices Feed */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-display font-bold text-ink">Recent Notices</h3>
            <Link to="/notices" className="text-sm text-brand-600 hover:text-brand-700 font-medium">
              View All →
            </Link>
          </div>
          <div className="space-y-3">
            <p className="text-sm text-ink/60">No notices yet. <Link to="/notices" className="text-brand-600 hover:underline">Post one</Link></p>
          </div>
        </div>
      </div>
    </MainLayout>
  )
}
