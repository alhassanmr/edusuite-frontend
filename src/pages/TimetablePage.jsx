import { useEffect, useState } from 'react'
import MainLayout from '../layouts/MainLayout'
import api from '../api/axios'
import { Plus, X, Trash2 } from 'lucide-react'

const DAYS = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY']
const DAY_ORDER = Object.fromEntries(DAYS.map((d, i) => [d, i]))

export default function TimetablePage() {
  const [entries, setEntries] = useState([])
  const [classes, setClasses] = useState([])
  const [subjects, setSubjects] = useState([])
  const [teachers, setTeachers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [filterClass, setFilterClass] = useState('')
  const [form, setForm] = useState({ schoolClassId: '', subjectId: '', teacherId: '', dayOfWeek: 'MONDAY', startTime: '08:00', endTime: '09:00', room: '' })

  useEffect(() => {
    fetchEntries()
    api.get('/classes').then((r) => setClasses(r.data)).catch(() => {})
    api.get('/subjects').then((r) => setSubjects(r.data)).catch(() => {})
    api.get('/teachers').then((r) => setTeachers(r.data)).catch(() => {})
  }, [])

  const fetchEntries = () => {
    setLoading(true)
    api.get('/timetable').then((r) => setEntries(r.data)).catch(() => {}).finally(() => setLoading(false))
  }

  const create = async (e) => {
    e.preventDefault()
    try {
      await api.post('/timetable', {
        schoolClass: { id: Number(form.schoolClassId) },
        subject: form.subjectId ? { id: Number(form.subjectId) } : null,
        teacher: form.teacherId ? { id: Number(form.teacherId) } : null,
        dayOfWeek: form.dayOfWeek,
        startTime: form.startTime,
        endTime: form.endTime,
        room: form.room || null,
      })
      setShowModal(false)
      fetchEntries()
    } catch (err) { alert(err.response?.data?.message || 'Failed to add lesson') }
  }

  const remove = async (id) => {
    if (!confirm('Remove this lesson?')) return
    try { await api.delete(`/timetable/${id}`); fetchEntries() }
    catch { alert('Failed to remove') }
  }

  const visible = entries
    .filter((e) => !filterClass || String(e.schoolClass?.id) === filterClass)
    .sort((a, b) => (DAY_ORDER[a.dayOfWeek] ?? 9) - (DAY_ORDER[b.dayOfWeek] ?? 9)
      || (a.startTime || '').localeCompare(b.startTime || ''))

  return (
    <MainLayout
      title="Timetable"
      subtitle="Weekly lesson schedule — visible to teachers and students in their portals"
      actions={<button onClick={() => setShowModal(true)} className="btn-primary"><Plus size={18} /> Add Lesson</button>}
    >
      <div className="mb-6 max-w-xs">
        <label className="label">Filter by Class</label>
        <select className="input" value={filterClass} onChange={(e) => setFilterClass(e.target.value)}>
          <option value="">All classes</option>
          {classes.map((c) => <option key={c.id} value={c.id}>{c.name} {c.section || ''}</option>)}
        </select>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full">
          <thead className="bg-black/3">
            <tr><th className="th">Day</th><th className="th">Time</th><th className="th">Class</th><th className="th">Subject</th><th className="th">Teacher</th><th className="th">Room</th><th className="th text-right"></th></tr>
          </thead>
          <tbody>
            {loading ? <tr><td className="td text-center py-8" colSpan="7">Loading...</td></tr>
              : visible.length === 0 ? <tr><td className="td text-center py-8 text-ink/50" colSpan="7">No lessons scheduled yet</td></tr>
              : visible.map((entry) => (
                <tr key={entry.id} className="hover:bg-black/2">
                  <td className="td font-semibold capitalize">{entry.dayOfWeek?.toLowerCase()}</td>
                  <td className="td text-sm">{entry.startTime} – {entry.endTime}</td>
                  <td className="td">{entry.schoolClass?.name} {entry.schoolClass?.section || ''}</td>
                  <td className="td">{entry.subject?.name || '—'}</td>
                  <td className="td text-sm">{entry.teacher ? `${entry.teacher.firstName} ${entry.teacher.lastName}` : '—'}</td>
                  <td className="td text-sm">{entry.room || '—'}</td>
                  <td className="td text-right">
                    <button onClick={() => remove(entry.id)} className="p-2 hover:bg-rust/10 rounded"><Trash2 size={16} className="text-rust/60" /></button>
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
              <h2 className="text-xl font-bold">Add Lesson</h2>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-black/5 rounded"><X size={20} /></button>
            </div>
            <form onSubmit={create} className="p-6 space-y-4">
              <div>
                <label className="label">Class *</label>
                <select className="input" value={form.schoolClassId} onChange={(e) => setForm({...form, schoolClassId: e.target.value})} required>
                  <option value="">Select class...</option>
                  {classes.map((c) => <option key={c.id} value={c.id}>{c.name} {c.section || ''}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Subject</label>
                <select className="input" value={form.subjectId} onChange={(e) => setForm({...form, subjectId: e.target.value})}>
                  <option value="">—</option>
                  {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Teacher</label>
                <select className="input" value={form.teacherId} onChange={(e) => setForm({...form, teacherId: e.target.value})}>
                  <option value="">—</option>
                  {teachers.map((t) => <option key={t.id} value={t.id}>{t.firstName} {t.lastName}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Day *</label>
                <select className="input" value={form.dayOfWeek} onChange={(e) => setForm({...form, dayOfWeek: e.target.value})}>
                  {DAYS.map((d) => <option key={d} value={d}>{d.charAt(0) + d.slice(1).toLowerCase()}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Start *</label>
                  <input type="time" className="input" value={form.startTime} onChange={(e) => setForm({...form, startTime: e.target.value})} required />
                </div>
                <div>
                  <label className="label">End *</label>
                  <input type="time" className="input" value={form.endTime} onChange={(e) => setForm({...form, endTime: e.target.value})} required />
                </div>
              </div>
              <input type="text" placeholder="Room (optional)" className="input" value={form.room} onChange={(e) => setForm({...form, room: e.target.value})} />
              <div className="flex gap-3 pt-4 border-t border-black/10">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 btn-secondary">Cancel</button>
                <button type="submit" className="flex-1 btn-primary">Add Lesson</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </MainLayout>
  )
}
