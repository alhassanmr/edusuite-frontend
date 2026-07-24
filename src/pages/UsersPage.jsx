import { useEffect, useState } from 'react'
import MainLayout from '../layouts/MainLayout'
import api from '../api/axios'
import { UserPlus, X } from 'lucide-react'

export default function UsersPage() {
  const [users, setUsers] = useState([])
  const [linkOptions, setLinkOptions] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [result, setResult] = useState(null)
  const [formData, setFormData] = useState({
    fullName: '', username: '', email: '', phone: '',
    role: 'PARENT', linkedRecordId: '', temporaryPassword: '',
    sendSms: true, sendEmail: true,
  })

  useEffect(() => { fetchUsers() }, [])

  useEffect(() => {
    // Load linkable records based on role selection
    const endpoint = formData.role === 'PARENT' ? '/parents'
      : formData.role === 'STUDENT' ? '/students' : '/teachers'
    api.get(endpoint).then((r) => setLinkOptions(r.data)).catch(() => setLinkOptions([]))
  }, [formData.role])

  const fetchUsers = () => {
    api.get('/users').then((r) => setUsers(r.data)).catch(() => {})
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const res = await api.post('/users/invite', {
        ...formData,
        linkedRecordId: formData.linkedRecordId ? Number(formData.linkedRecordId) : null,
      })
      setResult(res.data.message)
      setShowModal(false)
      fetchUsers()
      setFormData({ fullName: '', username: '', email: '', phone: '', role: 'PARENT', linkedRecordId: '', temporaryPassword: '', sendSms: true, sendEmail: true })
    } catch (err) {
      alert(err.response?.data?.message || 'Invite failed')
    }
  }

  const labelFor = (o) => o.firstName ? `${o.firstName} ${o.lastName}` : o.name

  return (
    <MainLayout
      title="Portal Users"
      subtitle="Invite parents, students & teachers to their portals"
      actions={<button onClick={() => setShowModal(true)} className="btn-primary"><UserPlus size={18} /> Invite User</button>}
    >
      {result && (
        <div className="card p-4 mb-6 bg-leaf/10 border-leaf/30 text-sm text-leaf">{result}</div>
      )}

      <div className="card overflow-hidden">
        <table className="w-full">
          <thead className="bg-black/3">
            <tr><th className="th">Name</th><th className="th">Username</th><th className="th">Role</th><th className="th">Email</th><th className="th">Status</th></tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr><td className="td text-center py-8 text-ink/50" colSpan="5">No portal users yet. Invite parents, students & teachers!</td></tr>
            ) : users.map((u) => (
              <tr key={u.id} className="hover:bg-black/2">
                <td className="td font-semibold">{u.fullName}</td>
                <td className="td font-mono text-sm">{u.username}</td>
                <td className="td"><span className="badge bg-brand-50 text-brand-600">{u.role}</span></td>
                <td className="td text-sm">{u.email}</td>
                <td className="td"><span className={`badge ${u.enabled ? 'bg-leaf/20 text-leaf' : 'bg-ink/10 text-ink/50'}`}>{u.enabled ? 'Active' : 'Disabled'}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="card w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b border-black/10 sticky top-0 bg-panel">
              <h2 className="text-xl font-bold">Invite Portal User</h2>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-black/5 rounded"><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="label">Role *</label>
                <select className="input" value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value, linkedRecordId: ''})}>
                  <option value="PARENT">Parent / Guardian</option>
                  <option value="STUDENT">Student</option>
                  <option value="TEACHER">Teacher</option>
                </select>
              </div>
              <div>
                <label className="label">Link to Record *</label>
                <select className="input" value={formData.linkedRecordId} onChange={(e) => setFormData({...formData, linkedRecordId: e.target.value})} required>
                  <option value="">Select {formData.role.toLowerCase()} record...</option>
                  {linkOptions.map((o) => (
                    <option key={o.id} value={o.id}>{labelFor(o)}</option>
                  ))}
                </select>
                <p className="text-xs text-ink/50 mt-1">Their portal will show data for this record</p>
              </div>
              <input type="text" placeholder="Full Name *" className="input" value={formData.fullName} onChange={(e) => setFormData({...formData, fullName: e.target.value})} required />
              <input type="text" placeholder="Username *" className="input" value={formData.username} onChange={(e) => setFormData({...formData, username: e.target.value})} required />
              <input type="email" placeholder="Email *" className="input" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} required />
              <input type="tel" placeholder="Phone (for SMS, e.g. +233...)" className="input" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} />
              <input type="text" placeholder="Temporary Password *" className="input" value={formData.temporaryPassword} onChange={(e) => setFormData({...formData, temporaryPassword: e.target.value})} required minLength={6} />
              <div className="flex gap-6">
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={formData.sendSms} onChange={(e) => setFormData({...formData, sendSms: e.target.checked})} />
                  Send SMS
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={formData.sendEmail} onChange={(e) => setFormData({...formData, sendEmail: e.target.checked})} />
                  Send Email
                </label>
              </div>
              <div className="flex gap-3 pt-4 border-t border-black/10">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 btn-secondary">Cancel</button>
                <button type="submit" className="flex-1 btn-primary">Create & Send Invite</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </MainLayout>
  )
}
