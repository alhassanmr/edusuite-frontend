import { useEffect, useState } from 'react'
import MainLayout from '../layouts/MainLayout'
import api from '../api/axios'
import { Plus, Search, Edit2, Trash2, X } from 'lucide-react'

export default function TeachersPage() {
  const [teachers, setTeachers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    subjectSpecialty: '',
    status: 'ACTIVE',
  })

  useEffect(() => {
    fetchTeachers()
  }, [])

  const fetchTeachers = async () => {
    try {
      setLoading(true)
      const res = await api.get('/teachers')
      setTeachers(res.data)
    } catch (err) {
      console.error('Failed to fetch teachers:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editingId) {
        await api.put(`/teachers/${editingId}`, formData)
      } else {
        await api.post('/teachers', formData)
      }
      setShowModal(false)
      resetForm()
      fetchTeachers()
    } catch (err) {
      alert('Failed to save teacher')
    }
  }

  const handleEdit = (teacher) => {
    setEditingId(teacher.id)
    setFormData(teacher)
    setShowModal(true)
  }

  const handleDelete = async (id) => {
    if (!confirm('Are you sure?')) return
    try {
      await api.delete(`/teachers/${id}`)
      fetchTeachers()
    } catch (err) {
      alert('Failed to delete teacher')
    }
  }

  const resetForm = () => {
    setEditingId(null)
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      subjectSpecialty: '',
      status: 'ACTIVE',
    })
  }

  return (
    <MainLayout
      title="Teachers"
      subtitle="Manage staff records"
      actions={
        <button onClick={() => setShowModal(true)} className="btn-primary">
          <Plus size={18} /> Add Teacher
        </button>
      }
    >
      <div className="card overflow-hidden">
        <table className="w-full">
          <thead className="bg-black/3">
            <tr>
              <th className="th">Name</th>
              <th className="th">Email</th>
              <th className="th">Subject</th>
              <th className="th">Phone</th>
              <th className="th">Status</th>
              <th className="th text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td className="td text-center py-8" colSpan="6">
                  Loading...
                </td>
              </tr>
            ) : teachers.length === 0 ? (
              <tr>
                <td className="td text-center py-8 text-ink/50" colSpan="6">
                  No teachers found
                </td>
              </tr>
            ) : (
              teachers.map((teacher) => (
                <tr key={teacher.id} className="hover:bg-black/2">
                  <td className="td font-semibold">
                    {teacher.firstName} {teacher.lastName}
                  </td>
                  <td className="td text-sm">{teacher.email}</td>
                  <td className="td text-sm">{teacher.subjectSpecialty || '—'}</td>
                  <td className="td text-sm">{teacher.phone || '—'}</td>
                  <td className="td">
                    <span className="badge bg-leaf/20 text-leaf">{teacher.status}</span>
                  </td>
                  <td className="td text-right space-x-2">
                    <button
                      onClick={() => handleEdit(teacher)}
                      className="p-2 hover:bg-black/5 rounded"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(teacher.id)}
                      className="p-2 hover:bg-rust/10 rounded"
                    >
                      <Trash2 size={16} className="text-rust/60" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="card w-full max-w-md">
            <div className="flex justify-between items-center p-6 border-b border-black/10">
              <h2 className="text-xl font-bold">
                {editingId ? 'Edit Teacher' : 'Add Teacher'}
              </h2>
              <button
                onClick={() => {
                  setShowModal(false)
                  resetForm()
                }}
                className="p-2 hover:bg-black/5 rounded"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <input
                type="text"
                placeholder="First Name"
                className="input"
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                required
              />
              <input
                type="text"
                placeholder="Last Name"
                className="input"
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                required
              />
              <input
                type="email"
                placeholder="Email"
                className="input"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
              <input
                type="tel"
                placeholder="Phone"
                className="input"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
              <input
                type="text"
                placeholder="Subject Specialty"
                className="input"
                value={formData.subjectSpecialty}
                onChange={(e) => setFormData({ ...formData, subjectSpecialty: e.target.value })}
              />
              <div className="flex gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false)
                    resetForm()
                  }}
                  className="flex-1 btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="flex-1 btn-primary">
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </MainLayout>
  )
}
