import { useEffect, useState } from 'react'
import api from '../../api/axios'
import { useAuth } from '../../context/AuthContext'
import PortalShell from './PortalShell'
import { CheckCircle } from 'lucide-react'

const DAY_ORDER = ['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY','SUNDAY']
const STATUSES = ['PRESENT', 'ABSENT', 'LATE', 'EXCUSED']

export default function TeacherPortal() {
  const { school } = useAuth()
  const [profile, setProfile] = useState(null)
  const [notices, setNotices] = useState([])
  const [tab, setTab] = useState('schedule')
  const [error, setError] = useState(null)

  useEffect(() => {
    api.get('/portal/teacher/me').then((r) => setProfile(r.data))
      .catch((err) => setError(err.response?.data?.message || 'Could not load profile'))
    api.get('/portal/teacher/notices').then((r) => setNotices(r.data)).catch(() => {})
  }, [])

  const schedule = [...(profile?.schedule || [])].sort((a, b) =>
    DAY_ORDER.indexOf(a.dayOfWeek) - DAY_ORDER.indexOf(b.dayOfWeek) || (a.startTime || '').localeCompare(b.startTime || ''))

  // unique classes from the teacher's schedule
  const myClasses = Object.values(
    (profile?.schedule || []).reduce((acc, entry) => {
      if (entry.schoolClass) acc[entry.schoolClass.id] = entry.schoolClass
      return acc
    }, {})
  )

  return (
    <PortalShell title="Teacher Portal" subtitle={school?.name}>
      {error && <div className="card p-6 bg-gold-400/10 border-gold-400/40 text-sm">{error}</div>}

      {profile && (
        <div className="card p-6 flex flex-wrap justify-between items-center gap-4">
          <div>
            <h2 className="text-xl font-display font-bold">
              {profile.teacher?.firstName} {profile.teacher?.lastName}
            </h2>
            <p className="text-sm text-ink/60">{profile.teacher?.subjectSpecialty || 'Teacher'}</p>
          </div>
          <div className="text-right">
            <p className="text-xs uppercase tracking-wide text-ink/50 font-semibold">Weekly Lessons</p>
            <p className="text-2xl font-display font-bold text-brand-600">{profile.weeklyLessons}</p>
          </div>
        </div>
      )}

      <div className="flex gap-2 border-b border-black/10 overflow-x-auto">
        {['schedule', 'attendance', 'notices'].map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2.5 text-sm font-semibold capitalize border-b-2 -mb-px whitespace-nowrap transition-colors ${
              tab === t ? 'border-brand-600 text-brand-600' : 'border-transparent text-ink/50 hover:text-ink'}`}>
            {t === 'attendance' ? 'Mark Attendance' : t}
          </button>
        ))}
      </div>

      {tab === 'schedule' && (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead className="bg-black/3"><tr><th className="th">Day</th><th className="th">Time</th><th className="th">Class</th><th className="th">Subject</th><th className="th">Room</th></tr></thead>
            <tbody>
              {schedule.length === 0 ? (
                <tr><td className="td text-center py-6 text-ink/50" colSpan="5">No lessons scheduled. Ask admin to set your timetable.</td></tr>
              ) : schedule.map((entry) => (
                <tr key={entry.id}>
                  <td className="td font-semibold capitalize">{entry.dayOfWeek?.toLowerCase()}</td>
                  <td className="td text-sm">{entry.startTime} – {entry.endTime}</td>
                  <td className="td">{entry.schoolClass?.name} {entry.schoolClass?.section}</td>
                  <td className="td">{entry.subject?.name || '—'}</td>
                  <td className="td text-sm">{entry.room || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'attendance' && <AttendanceMarker myClasses={myClasses} />}

      {tab === 'notices' && (
        <div className="space-y-3">
          {notices.length === 0 ? (
            <div className="card p-6 text-center text-ink/50">No notices</div>
          ) : notices.map((n) => (
            <div key={n.id} className="card p-5">
              <p className="font-semibold">{n.title}</p>
              <p className="text-sm text-ink/60 mt-1">{n.content}</p>
            </div>
          ))}
        </div>
      )}
    </PortalShell>
  )
}

function AttendanceMarker({ myClasses }) {
  const [classId, setClassId] = useState('')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [students, setStudents] = useState([])
  const [marks, setMarks] = useState({})
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)

  const loadStudents = async () => {
    if (!classId) return
    const res = await api.get(`/portal/teacher/classes/${classId}/students`)
    setStudents(res.data)
    const initial = {}
    res.data.forEach((s) => { initial[s.id] = 'PRESENT' })
    setMarks(initial)
    setSaved(false)
  }

  const submit = async () => {
    setSaving(true)
    try {
      await api.post('/portal/teacher/attendance/mark', {
        schoolClassId: Number(classId),
        date,
        entries: students.map((s) => ({ studentId: s.id, status: marks[s.id] })),
      })
      setSaved(true)
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save attendance')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="card p-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="label">Class</label>
          <select className="input" value={classId} onChange={(e) => setClassId(e.target.value)}>
            <option value="">Select class...</option>
            {myClasses.map((c) => (
              <option key={c.id} value={c.id}>{c.name} {c.section || ''}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Date</label>
          <input type="date" className="input" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div className="flex items-end">
          <button onClick={loadStudents} className="btn-secondary w-full" disabled={!classId}>Load Students</button>
        </div>
      </div>

      {students.length > 0 && (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead className="bg-black/3"><tr><th className="th">Student</th><th className="th">Status</th></tr></thead>
            <tbody>
              {students.map((s) => (
                <tr key={s.id}>
                  <td className="td font-semibold">{s.firstName} {s.lastName}</td>
                  <td className="td">
                    <div className="flex gap-1.5 flex-wrap">
                      {STATUSES.map((status) => (
                        <button key={status}
                          onClick={() => setMarks({ ...marks, [s.id]: status })}
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold transition-colors ${
                            marks[s.id] === status
                              ? status === 'PRESENT' ? 'bg-leaf text-white'
                                : status === 'ABSENT' ? 'bg-rust text-white'
                                : 'bg-gold-500 text-white'
                              : 'bg-black/5 text-ink/60 hover:bg-black/10'}`}>
                          {status}
                        </button>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="p-4 border-t border-black/5 flex justify-end items-center gap-3">
            {saved && <span className="text-sm text-leaf flex items-center gap-1"><CheckCircle size={16} /> Saved</span>}
            <button onClick={submit} disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : 'Save Attendance'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
