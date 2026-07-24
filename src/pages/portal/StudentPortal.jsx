import { useEffect, useState } from 'react'
import api from '../../api/axios'
import { useAuth } from '../../context/AuthContext'
import PortalShell from './PortalShell'
import { Calendar, FileText, DollarSign, Clock } from 'lucide-react'

const DAY_ORDER = ['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY','SUNDAY']

export default function StudentPortal() {
  const { school } = useAuth()
  const [profile, setProfile] = useState(null)
  const [results, setResults] = useState([])
  const [attendance, setAttendance] = useState([])
  const [fees, setFees] = useState([])
  const [timetable, setTimetable] = useState([])
  const [notices, setNotices] = useState([])
  const [tab, setTab] = useState('timetable')
  const [error, setError] = useState(null)

  useEffect(() => {
    api.get('/portal/student/me').then((r) => setProfile(r.data))
      .catch((err) => setError(err.response?.data?.message || 'Could not load profile'))
    api.get('/portal/student/results').then((r) => setResults(r.data)).catch(() => {})
    api.get('/portal/student/attendance').then((r) => setAttendance(r.data)).catch(() => {})
    api.get('/portal/student/fees').then((r) => setFees(r.data)).catch(() => {})
    api.get('/portal/student/timetable').then((r) => setTimetable(r.data)).catch(() => {})
    api.get('/portal/student/notices').then((r) => setNotices(r.data)).catch(() => {})
  }, [])

  const sortedTimetable = [...timetable].sort((a, b) =>
    DAY_ORDER.indexOf(a.dayOfWeek) - DAY_ORDER.indexOf(b.dayOfWeek) || (a.startTime || '').localeCompare(b.startTime || ''))

  return (
    <PortalShell title="Student Portal" subtitle={school?.name}>
      {error && <div className="card p-6 bg-gold-400/10 border-gold-400/40 text-sm">{error}</div>}

      {profile && (
        <div className="card p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-display font-bold">
              {profile.student?.firstName} {profile.student?.lastName}
            </h2>
            <p className="text-sm text-ink/60">
              {profile.schoolClass?.name || 'No class assigned'} · Adm. No: {profile.student?.admissionNumber}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs uppercase tracking-wide text-ink/50 font-semibold">Attendance</p>
            <p className="text-2xl font-display font-bold text-leaf">{profile.attendanceRate}%</p>
          </div>
        </div>
      )}

      <div className="flex gap-2 border-b border-black/10 overflow-x-auto">
        {['timetable', 'results', 'attendance', 'fees', 'notices'].map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2.5 text-sm font-semibold capitalize border-b-2 -mb-px whitespace-nowrap transition-colors ${
              tab === t ? 'border-brand-600 text-brand-600' : 'border-transparent text-ink/50 hover:text-ink'}`}>
            {t}
          </button>
        ))}
      </div>

      {tab === 'timetable' && (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead className="bg-black/3"><tr><th className="th">Day</th><th className="th">Time</th><th className="th">Subject</th><th className="th">Teacher</th><th className="th">Room</th></tr></thead>
            <tbody>
              {sortedTimetable.length === 0 ? (
                <tr><td className="td text-center py-6 text-ink/50" colSpan="5">Timetable not set yet</td></tr>
              ) : sortedTimetable.map((entry) => (
                <tr key={entry.id}>
                  <td className="td font-semibold capitalize">{entry.dayOfWeek?.toLowerCase()}</td>
                  <td className="td text-sm">{entry.startTime} – {entry.endTime}</td>
                  <td className="td">{entry.subject?.name || '—'}</td>
                  <td className="td text-sm">{entry.teacher ? `${entry.teacher.firstName} ${entry.teacher.lastName}` : '—'}</td>
                  <td className="td text-sm">{entry.room || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'results' && (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead className="bg-black/3"><tr><th className="th">Exam</th><th className="th">Subject</th><th className="th">Score</th><th className="th">Grade</th><th className="th">Remarks</th></tr></thead>
            <tbody>
              {results.length === 0 ? (
                <tr><td className="td text-center py-6 text-ink/50" colSpan="5">No published results yet</td></tr>
              ) : results.map((r) => (
                <tr key={r.id}>
                  <td className="td">{r.exam?.name}</td>
                  <td className="td">{r.exam?.subject?.name || '—'}</td>
                  <td className="td font-semibold">{r.score}</td>
                  <td className="td"><span className="badge bg-brand-50 text-brand-600">{r.grade}</span></td>
                  <td className="td text-sm">{r.remarks || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'attendance' && (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead className="bg-black/3"><tr><th className="th">Date</th><th className="th">Status</th></tr></thead>
            <tbody>
              {attendance.length === 0 ? (
                <tr><td className="td text-center py-6 text-ink/50" colSpan="2">No records</td></tr>
              ) : attendance.map((a) => (
                <tr key={a.id}>
                  <td className="td">{a.date}</td>
                  <td className="td"><span className={`badge ${a.status === 'PRESENT' ? 'bg-leaf/20 text-leaf' : 'bg-rust/20 text-rust'}`}>{a.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'fees' && (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead className="bg-black/3"><tr><th className="th">Term</th><th className="th">Due</th><th className="th">Paid</th><th className="th">Status</th></tr></thead>
            <tbody>
              {fees.length === 0 ? (
                <tr><td className="td text-center py-6 text-ink/50" colSpan="4">No invoices</td></tr>
              ) : fees.map((inv) => (
                <tr key={inv.id}>
                  <td className="td">{inv.term} {inv.academicYear}</td>
                  <td className="td font-semibold">₵{Number(inv.amountDue).toLocaleString()}</td>
                  <td className="td">₵{Number(inv.amountPaid).toLocaleString()}</td>
                  <td className="td"><span className={`badge ${inv.status === 'PAID' ? 'bg-leaf/20 text-leaf' : 'bg-rust/20 text-rust'}`}>{inv.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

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
