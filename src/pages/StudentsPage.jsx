import { useEffect, useState } from 'react'
import MainLayout from '../layouts/MainLayout'
import api from '../api/axios'
import { Plus, Search, Edit2, Trash2, X } from 'lucide-react'

export default function StudentsPage() {
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [classes, setClasses] = useState([])
  const [parents, setParents] = useState([])
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    admissionNumber: '',
    dateOfBirth: '',
    gender: 'Male',
    enrollmentDate: new Date().toISOString().split('T')[0],
    status: 'ACTIVE',
    address: '',
    schoolClassId: '',
    parentGuardianId: '',
  })

  useEffect(() => {
    api.get('/classes').then((r) => setClasses(r.data)).catch(() => {})
    api.get('/parents').then((r) => setParents(r.data)).catch(() => {})
  }, [])

  useEffect(() => {
    fetchStudents()
  }, [search])

  const fetchStudents = async () => {
    try {
      setLoading(true)
      const url = search ? `/students?q=${search}` : '/students'
      const res = await api.get(url)
      setStudents(res.data)
    } catch (err) {
      console.error('Failed to fetch students:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const payload = {
      ...formData,
      schoolClass: formData.schoolClassId ? { id: Number(formData.schoolClassId) } : null,
      parentGuardian: formData.parentGuardianId ? { id: Number(formData.parentGuardianId) } : null,
    }
    delete payload.schoolClassId
    delete payload.parentGuardianId
    try {
      if (editingId) {
        await api.put(`/students/${editingId}`, payload)
      } else {
        await api.post('/students', payload)
      }
      setShowModal(false)
      setEditingId(null)
      resetForm()
      fetchStudents()
    } catch (err) {
      alert('Failed to save student: ' + err.response?.data?.message)
    }
  }

  const handleEdit = (student) => {
    setEditingId(student.id)
    setFormData({
      ...student,
      schoolClassId: student.schoolClass?.id || '',
      parentGuardianId: student.parentGuardian?.id || '',
    })
    setShowModal(true)
  }

  const handleDelete = async (id) => {
    if (!confirm('Are you sure?')) return
    try {
      await api.delete(`/students/${id}`)
      fetchStudents()
    } catch (err) {
      alert('Failed to delete student')
    }
  }

  const resetForm = () => {
    setFormData({
      firstName: '',
      lastName: '',
      admissionNumber: '',
      dateOfBirth: '',
      gender: 'Male',
      enrollmentDate: new Date().toISOString().split('T')[0],
      status: 'ACTIVE',
      address: '',
      schoolClassId: '',
      parentGuardianId: '',
    })
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setEditingId(null)
    resetForm()
  }

  return (
    <MainLayout
      title="Students"
      subtitle="Manage all student records"
      actions={
        <button onClick={() => setShowModal(true)} className="btn-primary">
          <Plus size={18} /> Add Student
        </button>
      }
    >
      {/* Search Bar */}
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-ink/40" size={20} />
          <input
            type="text"
            placeholder="Search by name, admission number..."
            className="input pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <table className="w-full">
          <thead className="bg-black/3">
            <tr>
              <th className="th">Admission No.</th>
              <th className="th">Name</th>
              <th className="th">Gender</th>
              <th className="th">DOB</th>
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
            ) : students.length === 0 ? (
              <tr>
                <td className="td text-center py-8 text-ink/50" colSpan="6">
                  No students found
                </td>
              </tr>
            ) : (
              students.map((student) => (
                <tr key={student.id} className="hover:bg-black/2 transition-colors">
                  <td className="td font-mono text-sm">{student.admissionNumber}</td>
                  <td className="td font-semibold">
                    {student.firstName} {student.lastName}
                  </td>
                  <td className="td text-sm">{student.gender}</td>
                  <td className="td text-sm">{student.dateOfBirth || '—'}</td>
                  <td className="td">
                    <span
                      className={`badge ${
                        student.status === 'ACTIVE'
                          ? 'bg-leaf/20 text-leaf'
                          : 'bg-ink/20 text-ink/60'
                      }`}
                    >
                      {student.status}
                    </span>
                  </td>
                  <td className="td text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => handleEdit(student)}
                        className="p-2 hover:bg-black/5 rounded-lg transition-colors"
                      >
                        <Edit2 size={16} className="text-ink/60" />
                      </button>
                      <button
                        onClick={() => handleDelete(student.id)}
                        className="p-2 hover:bg-rust/10 rounded-lg transition-colors"
                      >
                        <Trash2 size={16} className="text-rust/60" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="card w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-black/10 sticky top-0 bg-panel">
              <h2 className="text-xl font-display font-bold">
                {editingId ? 'Edit Student' : 'Add New Student'}
              </h2>
              <button onClick={handleCloseModal} className="p-2 hover:bg-black/5 rounded-lg">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">First Name *</label>
                  <input
                    type="text"
                    className="input"
                    value={formData.firstName}
                    onChange={(e) =>
                      setFormData({ ...formData, firstName: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label className="label">Last Name *</label>
                  <input
                    type="text"
                    className="input"
                    value={formData.lastName}
                    onChange={(e) =>
                      setFormData({ ...formData, lastName: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label className="label">Admission Number *</label>
                  <input
                    type="text"
                    className="input"
                    value={formData.admissionNumber}
                    onChange={(e) =>
                      setFormData({ ...formData, admissionNumber: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label className="label">Gender</label>
                  <select
                    className="input"
                    value={formData.gender}
                    onChange={(e) =>
                      setFormData({ ...formData, gender: e.target.value })
                    }
                  >
                    <option>Male</option>
                    <option>Female</option>
                  </select>
                </div>
                <div>
                  <label className="label">Date of Birth</label>
                  <input
                    type="date"
                    className="input"
                    value={formData.dateOfBirth}
                    onChange={(e) =>
                      setFormData({ ...formData, dateOfBirth: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="label">Enrollment Date</label>
                  <input
                    type="date"
                    className="input"
                    value={formData.enrollmentDate}
                    onChange={(e) =>
                      setFormData({ ...formData, enrollmentDate: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="label">Status</label>
                  <select
                    className="input"
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({ ...formData, status: e.target.value })
                    }
                  >
                    <option>ACTIVE</option>
                    <option>GRADUATED</option>
                    <option>WITHDRAWN</option>
                  </select>
                </div>
                <div>
                  <label className="label">Address</label>
                  <input
                    type="text"
                    className="input"
                    value={formData.address}
                    onChange={(e) =>
                      setFormData({ ...formData, address: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="label">Class</label>
                  <select
                    className="input"
                    value={formData.schoolClassId}
                    onChange={(e) => setFormData({ ...formData, schoolClassId: e.target.value })}
                  >
                    <option value="">No class assigned</option>
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>{c.name} {c.section || ''}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">Parent / Guardian</label>
                  <select
                    className="input"
                    value={formData.parentGuardianId}
                    onChange={(e) => setFormData({ ...formData, parentGuardianId: e.target.value })}
                  >
                    <option value="">No parent linked</option>
                    {parents.map((p) => (
                      <option key={p.id} value={p.id}>{p.firstName} {p.lastName} ({p.relationship || 'Guardian'})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t border-black/10">
                <button type="button" onClick={handleCloseModal} className="flex-1 btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="flex-1 btn-primary">
                  {editingId ? 'Update' : 'Create'} Student
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </MainLayout>
  )
}
