import { useEffect, useState } from 'react'
import MainLayout from '../layouts/MainLayout'
import api from '../api/axios'
import { Plus, Edit2, Trash2, X } from 'lucide-react'

const EMPTY = { firstName: '', lastName: '', phone: '', email: '', occupation: '', address: '', relationship: 'Mother' }

export default function ParentsPage() {
  const [parents, setParents] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState(EMPTY)

  useEffect(() => { fetchParents() }, [])

  const fetchParents = async () => {
    try {
      setLoading(true)
      const res = await api.get('/parents')
      setParents(res.data)
    } catch (err) { console.error(err) } finally { setLoading(false) }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editingId) await api.put(`/parents/${editingId}`, formData)
      else await api.post('/parents', formData)
      closeModal()
      fetchParents()
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save parent')
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this parent/guardian?')) return
    try { await api.delete(`/parents/${id}`); fetchParents() }
    catch { alert('Failed to delete — they may be linked to students') }
  }

  const openEdit = (p) => { setEditingId(p.id); setFormData(p); setShowModal(true) }
  const closeModal = () => { setShowModal(false); setEditingId(null); setFormData(EMPTY) }

  return (
    <MainLayout
      title="Parents & Guardians"
      subtitle="Family contacts — link them to students, then invite them to the parent portal"
      actions={<button onClick={() => setShowModal(true)} className="btn-primary"><Plus size={18} /> Add Parent</button>}
    >
      <div className="card overflow-hidden">
        <table className="w-full">
          <thead className="bg-black/3">
            <tr><th className="th">Name</th><th className="th">Relationship</th><th className="th">Phone</th><th className="th">Email</th><th className="th text-right">Actions</th></tr>
          </thead>
          <tbody>
            {loading ? <tr><td className="td text-center py-8" colSpan="5">Loading...</td></tr>
              : parents.length === 0 ? <tr><td className="td text-center py-8 text-ink/50" colSpan="5">No parents yet — add family contacts here</td></tr>
              : parents.map((p) => (
                <tr key={p.id} className="hover:bg-black/2">
                  <td className="td font-semibold">{p.firstName} {p.lastName}</td>
                  <td className="td text-sm">{p.relationship || '—'}</td>
                  <td className="td text-sm">{p.phone || '—'}</td>
                  <td className="td text-sm">{p.email || '—'}</td>
                  <td className="td text-right space-x-2">
                    <button onClick={() => openEdit(p)} className="p-2 hover:bg-black/5 rounded"><Edit2 size={16} /></button>
                    <button onClick={() => handleDelete(p.id)} className="p-2 hover:bg-rust/10 rounded"><Trash2 size={16} className="text-rust/60" /></button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="card w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b border-black/10">
              <h2 className="text-xl font-bold">{editingId ? 'Edit Parent' : 'Add Parent / Guardian'}</h2>
              <button onClick={closeModal} className="p-2 hover:bg-black/5 rounded"><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <input type="text" placeholder="First Name *" className="input" value={formData.firstName || ''} onChange={(e) => setFormData({...formData, firstName: e.target.value})} required />
                <input type="text" placeholder="Last Name *" className="input" value={formData.lastName || ''} onChange={(e) => setFormData({...formData, lastName: e.target.value})} required />
              </div>
              <select className="input" value={formData.relationship || 'Mother'} onChange={(e) => setFormData({...formData, relationship: e.target.value})}>
                <option>Mother</option><option>Father</option><option>Guardian</option>
              </select>
              <input type="tel" placeholder="Phone (for SMS, e.g. +233...)" className="input" value={formData.phone || ''} onChange={(e) => setFormData({...formData, phone: e.target.value})} />
              <input type="email" placeholder="Email" className="input" value={formData.email || ''} onChange={(e) => setFormData({...formData, email: e.target.value})} />
              <input type="text" placeholder="Occupation" className="input" value={formData.occupation || ''} onChange={(e) => setFormData({...formData, occupation: e.target.value})} />
              <input type="text" placeholder="Address" className="input" value={formData.address || ''} onChange={(e) => setFormData({...formData, address: e.target.value})} />
              <div className="flex gap-3 pt-4 border-t border-black/10">
                <button type="button" onClick={closeModal} className="flex-1 btn-secondary">Cancel</button>
                <button type="submit" className="flex-1 btn-primary">{editingId ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </MainLayout>
  )
}
