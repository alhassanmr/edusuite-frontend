import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { LogIn, AlertCircle } from 'lucide-react'

export default function LoginPage() {
  const navigate = useNavigate()
  const { login, loading, error } = useAuth()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    const success = await login(username, password)
    if (success) navigate('/dashboard')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-600 to-brand-700 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Card */}
        <div className="card p-8 space-y-6">
          {/* Logo & Title */}
          <div className="text-center space-y-2">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-brand-600 to-brand-700 rounded-2xl text-white text-2xl font-bold">
              E
            </div>
            <h1 className="text-2xl font-display font-bold text-ink">EduSuite</h1>
            <p className="text-sm text-ink/60">School Management Platform</p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="flex gap-3 p-4 bg-rust/10 border border-rust/30 rounded-lg">
              <AlertCircle size={20} className="text-rust flex-shrink-0" />
              <p className="text-sm text-rust">{error}</p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Username</label>
              <input
                type="text"
                className="input"
                placeholder="your_username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="label">Password</label>
              <input
                type="password"
                className="input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary justify-center"
            >
              {loading ? (
                <>
                  <span className="animate-spin">⏳</span> Logging in...
                </>
              ) : (
                <>
                  <LogIn size={18} /> Login
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-black/10" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-3 bg-panel text-ink/50">New here?</span>
            </div>
          </div>

          {/* Register Link */}
          <Link to="/register" className="w-full btn-secondary justify-center">
            Create School Account
          </Link>
        </div>

        {/* Demo Credentials */}
        <div className="mt-8 text-center text-white/80 text-sm space-y-1">
          <p>Demo credentials (dev only):</p>
          <p className="font-mono text-white/60">admin / Admin@123</p>
        </div>
      </div>
    </div>
  )
}
