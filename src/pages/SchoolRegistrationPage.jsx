import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { AlertCircle, CheckCircle, Building2 } from 'lucide-react'

export default function SchoolRegistrationPage() {
  const navigate = useNavigate()
  const { registerSchool, loading, error } = useAuth()
  const [step, setStep] = useState(1)
  const [success, setSuccess] = useState(false)
  const [formData, setFormData] = useState({
    schoolName: '',
    slug: '',
    schoolContactEmail: '',
    schoolPhone: '',
    schoolAddress: '',
    schoolCity: '',
    schoolCountry: 'Ghana',
    adminFullName: '',
    adminUsername: '',
    adminEmail: '',
    adminPassword: '',
    confirmPassword: '',
  })

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
      // Auto-generate slug from school name
      ...(name === 'schoolName' && {
        slug: value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      }),
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    // Validation
    if (formData.adminPassword !== formData.confirmPassword) {
      alert('Passwords do not match')
      return
    }

    const success = await registerSchool(formData)
    if (success) {
      setSuccess(true)
      setTimeout(() => navigate('/dashboard'), 2000)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-leaf to-emerald-600 flex items-center justify-center p-4">
        <div className="card p-8 max-w-md text-center space-y-4">
          <CheckCircle size={64} className="text-leaf mx-auto" />
          <h1 className="text-2xl font-display font-bold text-ink">School Registered!</h1>
          <p className="text-ink/70">Redirecting to dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-600 to-brand-700 p-4 py-12">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="card p-8 mb-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 bg-brand-50 rounded-xl flex items-center justify-center">
              <Building2 size={32} className="text-brand-600" />
            </div>
            <div>
              <h1 className="text-2xl font-display font-bold text-ink">
                Register Your School
              </h1>
              <p className="text-sm text-ink/60">Step {step} of 2</p>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-black/10 rounded-full h-1.5">
            <div
              className="bg-brand-600 h-full rounded-full transition-all"
              style={{ width: `${(step / 2) * 100}%` }}
            />
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="card bg-rust/10 border border-rust/30 p-4 flex gap-3">
              <AlertCircle size={20} className="text-rust flex-shrink-0" />
              <p className="text-sm text-rust">{error}</p>
            </div>
          )}

          {/* Step 1: School Details */}
          {step === 1 && (
            <div className="card p-8 space-y-6">
              <h2 className="text-xl font-display font-bold text-ink">School Information</h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="label">School Name *</label>
                  <input
                    type="text"
                    name="schoolName"
                    className="input"
                    placeholder="e.g., St. Mary's Primary School"
                    value={formData.schoolName}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div>
                  <label className="label">School Slug *</label>
                  <input
                    type="text"
                    name="slug"
                    className="input bg-black/5"
                    placeholder="auto-generated"
                    value={formData.slug}
                    onChange={handleChange}
                    readOnly
                  />
                  <p className="text-xs text-ink/50 mt-1">Unique identifier (auto-generated from name)</p>
                </div>

                <div>
                  <label className="label">Contact Email *</label>
                  <input
                    type="email"
                    name="schoolContactEmail"
                    className="input"
                    placeholder="school@example.com"
                    value={formData.schoolContactEmail}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div>
                  <label className="label">Phone</label>
                  <input
                    type="tel"
                    name="schoolPhone"
                    className="input"
                    placeholder="+233 123 456 7890"
                    value={formData.schoolPhone}
                    onChange={handleChange}
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="label">Address</label>
                  <input
                    type="text"
                    name="schoolAddress"
                    className="input"
                    placeholder="123 Education Street"
                    value={formData.schoolAddress}
                    onChange={handleChange}
                  />
                </div>

                <div>
                  <label className="label">City</label>
                  <input
                    type="text"
                    name="schoolCity"
                    className="input"
                    placeholder="Accra"
                    value={formData.schoolCity}
                    onChange={handleChange}
                  />
                </div>

                <div>
                  <label className="label">Country</label>
                  <select
                    name="schoolCountry"
                    className="input"
                    value={formData.schoolCountry}
                    onChange={handleChange}
                  >
                    <option>Ghana</option>
                    <option>Nigeria</option>
                    <option>Kenya</option>
                    <option>Uganda</option>
                    <option>South Africa</option>
                    <option>United Kingdom</option>
                    <option>United States</option>
                    <option>Canada</option>
                    <option>India</option>
                    <option>Other</option>
                  </select>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setStep(2)}
                className="w-full btn-primary justify-center"
              >
                Continue to Admin Setup
              </button>
            </div>
          )}

          {/* Step 2: Admin Account */}
          {step === 2 && (
            <div className="card p-8 space-y-6">
              <h2 className="text-xl font-display font-bold text-ink">Administrator Account</h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="label">Full Name</label>
                  <input
                    type="text"
                    name="adminFullName"
                    className="input"
                    placeholder="Your full name"
                    value={formData.adminFullName}
                    onChange={handleChange}
                  />
                </div>

                <div>
                  <label className="label">Username *</label>
                  <input
                    type="text"
                    name="adminUsername"
                    className="input"
                    placeholder="your_username"
                    value={formData.adminUsername}
                    onChange={handleChange}
                    required
                  />
                  <p className="text-xs text-ink/50 mt-1">Used to log in</p>
                </div>

                <div>
                  <label className="label">Email *</label>
                  <input
                    type="email"
                    name="adminEmail"
                    className="input"
                    placeholder="you@example.com"
                    value={formData.adminEmail}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div>
                  <label className="label">Password *</label>
                  <input
                    type="password"
                    name="adminPassword"
                    className="input"
                    placeholder="••••••••"
                    value={formData.adminPassword}
                    onChange={handleChange}
                    required
                  />
                  <p className="text-xs text-ink/50 mt-1">Min. 6 characters</p>
                </div>

                <div>
                  <label className="label">Confirm Password *</label>
                  <input
                    type="password"
                    name="confirmPassword"
                    className="input"
                    placeholder="••••••••"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="flex-1 btn-secondary justify-center"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 btn-primary justify-center"
                >
                  {loading ? (
                    <>
                      <span className="animate-spin">⏳</span> Creating School...
                    </>
                  ) : (
                    'Complete Registration'
                  )}
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  )
}
