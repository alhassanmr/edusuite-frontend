import { useEffect, useState } from 'react'
import MainLayout from '../layouts/MainLayout'
import api from '../api/axios'
import { Plus, X, ClipboardList, Send } from 'lucide-react'

export default function ExamsPage() {
  const [exams, setExams] = useState([])
  const [classes, setClasses] = useState([])
  const [subjects, setSubjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [resultsExam, setResultsExam] = useState(null)
  const [form, setForm] = useState({ name: '', term: 'Term 1', academicYear: '2025/2026', schoolClassId: '', subjectId: '', examDate: '', maxScore: 100 })
  const [newSubject, setNewSubject] = useState('')

  useEffect(() => {
    fetchExams()
    api.get('/classes').then((r) => setClasses(r.data)).catch(() => {})
    fetchSubjects()
  }, [])

  const fetchExams = () => {
    setLoading(true)
    api.get('/exams').then((r) => setExams(r.data)).catch(() => {}).finally(() => setLoading(false))
  }
  const fetchSubjects = () => api.get('/subjects').then((r) => setSubjects(r.data)).catch(() => {})

  const addSubject = async () => {
    if (!newSubject.trim()) return
    try {
      await api.post('/subjects', { name: newSubject.trim() })
      setNewSubject('')
      fetchSubjects()
    } catch { alert('Failed to add subject') }
  }

  const createExam = async (e) => {
    e.preventDefault()
    try {
      await api.post('/exams', {
        name: form.name,
        term: form.term,
        academicYear: form.academicYear,
        schoolClass: form.schoolClassId ? { id: Number(form.schoolClassId) } : null,
        subject: form.subjectId ? { id: Number(form.subjectId) } : null,
        examDate: form.examDate || null,
        maxScore: Number(form.maxScore) || 100,
      })
      setShowCreate(false)
      setForm({ name: '', term: 'Term 1', academicYear: '2025/2026', schoolClassId: '', subjectId: '', examDate: '', maxScore: 100 })
      fetchExams()
    } catch (err) { alert(err.response?.data?.message || 'Failed to create exam') }
  }

  const publish = async (exam) => {
    if (!confirm(`Publish "${exam.name}"? Parents will be notified of all recorded results by SMS/email.`)) return
    try {
      await api.post(`/exams/${exam.id}/publish`)
      fetchExams()
    } catch (err) { alert(err.response?.data?.message || 'Failed to publish') }
  }

  return (
    <MainLayout
      title="Exams & Results"
      subtitle="Create exams, enter scores, publish to parents & students"
      actions={<button onClick={() => setShowCreate(true)} className="btn-primary"><Plus size={18} /> Create Exam</button>}
    >
      <div className="card overflow-hidden">
        <table className="w-full">
          <thead className="bg-black/3">
            <tr><th className="th">Exam</th><th className="th">Class</th><th className="th">Subject</th><th className="th">Date</th><th className="th">Status</th><th className="th text-right">Actions</th></tr>
          </thead>
          <tbody>
            {loading ? <tr><td className="td text-center py-8" colSpan="6">Loading...</td></tr>
              : exams.length === 0 ? <tr><td className="td text-center py-8 text-ink/50" colSpan="6">No exams yet</td></tr>
              : exams.map((exam) => (
                <tr key={exam.id} className="hover:bg-black/2">
                  <td className="td font-semibold">{exam.name}</td>
                  <td className="td">{exam.schoolClass ? `${exam.schoolClass.name} ${exam.schoolClass.section || ''}` : '—'}</td>
                  <td className="td">{exam.subject?.name || '—'}</td>
                  <td className="td text-sm">{exam.examDate || '—'}</td>
                  <td className="td"><span className={`badge ${exam.published ? 'bg-leaf/20 text-leaf' : 'bg-gold-400/20 text-gold-500'}`}>{exam.published ? 'Published' : 'Draft'}</span></td>
                  <td className="td text-right space-x-2">
                    <button onClick={() => setResultsExam(exam)} className="btn-secondary !py-1.5 !px-3 text-xs">
                      <ClipboardList size={14} /> Results
                    </button>
                    {!exam.published && (
                      <button onClick={() => publish(exam)} className="btn-primary !py-1.5 !px-3 text-xs">
                        <Send size={14} /> Publish
                      </button>
                    )}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {showCreate && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="card w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b border-black/10">
              <h2 className="text-xl font-bold">Create Exam</h2>
              <button onClick={() => setShowCreate(false)} className="p-2 hover:bg-black/5 rounded"><X size={20} /></button>
            </div>
            <form onSubmit={createExam} className="p-6 space-y-4">
              <input type="text" placeholder="Exam name, e.g. End of Term 1 *" className="input" value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} required />
              <div className="grid grid-cols-2 gap-4">
                <select className="input" value={form.term} onChange={(e) => setForm({...form, term: e.target.value})}>
                  <option>Term 1</option><option>Term 2</option><option>Term 3</option>
                </select>
                <input type="text" className="input" value={form.academicYear} onChange={(e) => setForm({...form, academicYear: e.target.value})} />
              </div>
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
                  <option value="">General / no subject</option>
                  {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
                <div className="flex gap-2 mt-2">
                  <input type="text" placeholder="Add new subject..." className="input" value={newSubject} onChange={(e) => setNewSubject(e.target.value)} />
                  <button type="button" onClick={addSubject} className="btn-secondary">Add</button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Exam Date</label>
                  <input type="date" className="input" value={form.examDate} onChange={(e) => setForm({...form, examDate: e.target.value})} />
                </div>
                <div>
                  <label className="label">Max Score</label>
                  <input type="number" min="1" className="input" value={form.maxScore} onChange={(e) => setForm({...form, maxScore: e.target.value})} />
                </div>
              </div>
              <div className="flex gap-3 pt-4 border-t border-black/10">
                <button type="button" onClick={() => setShowCreate(false)} className="flex-1 btn-secondary">Cancel</button>
                <button type="submit" className="flex-1 btn-primary">Create Exam</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {resultsExam && <ResultsModal exam={resultsExam} onClose={() => setResultsExam(null)} />}
    </MainLayout>
  )
}

function ResultsModal({ exam, onClose }) {
  const [students, setStudents] = useState([])
  const [scores, setScores] = useState({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!exam.schoolClass?.id) return
    // Load class roster + existing results
    Promise.all([
      api.get(`/students?classId=${exam.schoolClass.id}`),
      api.get(`/exams/${exam.id}/results`),
    ]).then(([sRes, rRes]) => {
      setStudents(sRes.data)
      const existing = {}
      rRes.data.forEach((r) => { if (r.student?.id) existing[r.student.id] = r.score })
      setScores(existing)
    }).catch(() => {})
  }, [exam])

  const saveAll = async () => {
    setSaving(true)
    try {
      for (const s of students) {
        const score = scores[s.id]
        if (score !== undefined && score !== '' && score !== null) {
          await api.post(`/exams/${exam.id}/results/${s.id}`, { score: Number(score) })
        }
      }
      alert('Results saved. Use Publish to notify parents.')
      onClose()
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save some results')
    } finally { setSaving(false) }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="card w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b border-black/10 sticky top-0 bg-panel">
          <div>
            <h2 className="text-xl font-bold">{exam.name}</h2>
            <p className="text-xs text-ink/50">Enter scores out of {exam.maxScore}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-black/5 rounded"><X size={20} /></button>
        </div>
        <div className="p-6 space-y-3">
          {students.length === 0 ? (
            <p className="text-sm text-ink/50 text-center py-4">No students in this class</p>
          ) : students.map((s) => (
            <div key={s.id} className="flex items-center justify-between gap-4">
              <p className="text-sm font-semibold">{s.firstName} {s.lastName}</p>
              <input type="number" min="0" max={exam.maxScore} className="input !w-24 text-center"
                value={scores[s.id] ?? ''} placeholder="—"
                onChange={(e) => setScores({ ...scores, [s.id]: e.target.value })} />
            </div>
          ))}
        </div>
        <div className="p-6 border-t border-black/10 flex gap-3">
          <button onClick={onClose} className="flex-1 btn-secondary">Cancel</button>
          <button onClick={saveAll} disabled={saving || students.length === 0} className="flex-1 btn-primary">
            {saving ? 'Saving...' : 'Save Results'}
          </button>
        </div>
      </div>
    </div>
  )
}
