import { useState } from 'react'
import MainLayout from '../layouts/MainLayout'
import { useAuth } from '../context/AuthContext'

export default function SettingsPage() {
  const { school, user } = useAuth()
  const [formData, setFormData] = useState(school || {})

  const handleSubmit = async (e) => {
    e.preventDefault()
    alert('Settings updated! (Not implemented yet)')
  }

  return (
    <MainLayout title="Settings" subtitle="School configuration">
      <div className="card p-8 max-w-2xl">
        <h2 className="text-lg font-bold mb-6">School Settings</h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="label">School Name</label>
            <input type="text" className="input" value={formData.name || ''} onChange={(e) => setFormData({...formData, name: e.target.value})} />
          </div>
          <div>
            <label className="label">Contact Email</label>
            <input type="email" className="input" value={formData.contactEmail || ''} onChange={(e) => setFormData({...formData, contactEmail: e.target.value})} />
          </div>
          <div>
            <label className="label">Phone</label>
            <input type="tel" className="input" value={formData.phone || ''} onChange={(e) => setFormData({...formData, phone: e.target.value})} />
          </div>
          <button type="submit" className="btn-primary">Save Changes</button>
        </form>
      </div>
    </MainLayout>
  )
}
