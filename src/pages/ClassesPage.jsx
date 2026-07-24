import { useEffect, useState } from 'react'
import MainLayout from '../layouts/MainLayout'
import api from '../api/axios'
import { Plus, X } from 'lucide-react'

export default function ClassesPage() {
  const [classes, setClasses] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [formData, setFormData] = useState({ name: '', section: '', academicYear: '' })

  useEffect(() => {
    fetchClasses()
  }, [])

  const fetchClasses = async () => {
    try {
      const res = await api.get('/classes')
      setClasses(res.data)
    } catch (err) {
      console.error('Failed to fetch classes:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await api.post('/classes', formData)
      setShowModal(false)
      setFormData({ name: '', section: '', academicYear: '' })
      fetchClasses()
    } catch (err) {
      alert('Failed to create class')
    }
  }

  return (
    <MainLayout
      title="Classes"
      subtitle="Manage school classes"
      actions={<button onClick={() => setShowModal(true)} className="btn-primary"><Plus size={18} /> Add Class</button>}
    >
      <div className="card overflow-hidden">
        <table className="w-full">
          <thead className="bg-black/3">
            <tr>
              <th className="th">Name</th>
              <th className="th">Section</th>
              <th className="th">Academic Year</th>
            </tr>
          </thead>
          <tbody>
            {loading ? <tr><td className="td text-center py-8" colSpan="3">Loading...</td></tr> : classes.length === 0 ? <tr><td className="td text-center py-8 text-ink/50" colSpan="3">No classes found</td></tr> : classes.map((c) => (
              <tr key={c.id} className="hover:bg-black/2">
                <td className="td font-semibold">{c.name}</td>
                <td className="td">{c.section || '—'}</td>
                <td className="td">{c.academicYear || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="card w-full max-w-md">
            <div className="flex justify-between p-6 border-b">
              <h2 className="text-xl font-bold">Add Class</h2>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-black/5 rounded"><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <input type="text" placeholder="Class Name" className="input" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required />
              <input type="text" placeholder="Section (A, B, C...)" className="input" value={formData.section} onChange={(e) => setFormData({...formData, section: e.target.value})} />
              <input type="text" placeholder="Academic Year (2024/2025)" className="input" value={formData.academicYear} onChange={(e) => setFormData({...formData, academicYear: e.target.value})} />
              <div className="flex gap-3 pt-4 border-t">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 btn-secondary">Cancel</button>
                <button type="submit" className="flex-1 btn-primary">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </MainLayout>
  )
}
