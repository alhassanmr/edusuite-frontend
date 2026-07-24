import { useEffect, useState } from 'react'
import api from '../../api/axios'
import { useAuth } from '../../context/AuthContext'
import PortalShell from './PortalShell'
import { Users, Calendar, DollarSign, FileText, Bell } from 'lucide-react'

export default function ParentPortal() {
  const { school } = useAuth()
  const [children, setChildren] = useState([])
  const [selected, setSelected] = useState(null)
  const [overview, setOverview] = useState(null)
  const [notices, setNotices] = useState([])
  const [tab, setTab] = useState('overview')
  const [error, setError] = useState(null)

  useEffect(() => {
    api.get('/portal/parent/children')
      .then((res) => {
        setChildren(res.data)
        if (res.data.length > 0) setSelected(res.data[0].id)
      })
      .catch((err) => setError(err.response?.data?.message || 'Could not load children'))
    api.get('/portal/parent/notices').then((res) => setNotices(res.data)).catch(() => {})
  }, [])

  useEffect(() => {
    if (!selected) return
    api.get(`/portal/parent/children/${selected}/overview`)
      .then((res) => setOverview(res.data))
      .catch(() => {})
  }, [selected])

  const child = children.find((c) => c.id === selected)

  return (
    <PortalShell title="Parent Portal" subtitle={school?.name}>
      {error && (
        <div className="card p-6 bg-gold-400/10 border-gold-400/40 text-sm text-ink/80">{error}</div>
      )}

      {/* Child selector */}
      {children.length > 0 && (
        <div className="flex gap-3 flex-wrap">
          {children.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelected(c.id)}
              className={`px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                selected === c.id ? 'bg-brand-600 text-white' : 'bg-white border border-black/10 hover:bg-black/5'
              }`}
            >
              {c.firstName} {c.lastName}
            </button>
          ))}
        </div>
      )}

      {overview && (
        <>
          {/* Summary cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="card p-6">
              <div className="flex items-center gap-3 mb-2">
                <Calendar size={18} className="text-leaf" />
                <p className="text-sm text-ink/60">Attendance Rate</p>
              </div>
              <p className="text-3xl font-display font-bold">{overview.attendanceRate}%</p>
              <p className="text-xs text-ink/50 mt-1">{overview.totalAttendanceRecords} records</p>
            </div>
            <div className="card p-6">
              <div className="flex items-center gap-3 mb-2">
                <DollarSign size={18} className={overview.feesOutstanding > 0 ? 'text-rust' : 'text-leaf'} />
                <p className="text-sm text-ink/60">Fees Outstanding</p>
              </div>
              <p className="text-3xl font-display font-bold">₵{Number(overview.feesOutstanding).toLocaleString()}</p>
              {Number(overview.feesOutstanding) > 0 && (
                <p className="text-xs text-rust mt-1">Payment due — contact school office</p>
              )}
            </div>
            <div className="card p-6">
              <div className="flex items-center gap-3 mb-2">
                <FileText size={18} className="text-brand-600" />
                <p className="text-sm text-ink/60">Published Results</p>
              </div>
              <p className="text-3xl font-display font-bold">{overview.publishedResults?.length || 0}</p>
              <p className="text-xs text-ink/50 mt-1">Class: {child?.schoolClass?.name || '—'}</p>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 border-b border-black/10">
            {['overview', 'attendance', 'fees', 'results'].map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-4 py-2.5 text-sm font-semibold capitalize border-b-2 -mb-px transition-colors ${
                  tab === t ? 'border-brand-600 text-brand-600' : 'border-transparent text-ink/50 hover:text-ink'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {tab === 'overview' && (
            <div className="card p-6 space-y-3">
              <h3 className="font-display font-bold">Recent Notices</h3>
              {notices.length === 0 ? (
                <p className="text-sm text-ink/50">No notices</p>
              ) : (
                notices.slice(0, 5).map((n) => (
                  <div key={n.id} className="border-t border-black/5 pt-3">
                    <p className="font-semibold text-sm">{n.title}</p>
                    <p className="text-sm text-ink/60 mt-1">{n.content}</p>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'attendance' && <AttendanceTable studentId={selected} />}
          {tab === 'fees' && <FeesTable invoices={overview.invoices || []} />}
          {tab === 'results' && <ResultsTable results={overview.publishedResults || []} />}
        </>
      )}
    </PortalShell>
  )
}

function AttendanceTable({ studentId }) {
  const [records, setRecords] = useState([])
  useEffect(() => {
    api.get(`/portal/parent/children/${studentId}/attendance`).then((res) => setRecords(res.data)).catch(() => {})
  }, [studentId])
  return (
    <div className="card overflow-hidden">
      <table className="w-full">
        <thead className="bg-black/3"><tr><th className="th">Date</th><th className="th">Status</th><th className="th">Remarks</th></tr></thead>
        <tbody>
          {records.length === 0 ? (
            <tr><td className="td text-center py-6 text-ink/50" colSpan="3">No attendance records</td></tr>
          ) : records.map((a) => (
            <tr key={a.id}>
              <td className="td">{a.date}</td>
              <td className="td">
                <span className={`badge ${a.status === 'PRESENT' ? 'bg-leaf/20 text-leaf' : a.status === 'ABSENT' ? 'bg-rust/20 text-rust' : 'bg-gold-400/20 text-gold-500'}`}>{a.status}</span>
              </td>
              <td className="td text-sm">{a.remarks || '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function FeesTable({ invoices }) {
  const [paying, setPaying] = useState(null)

  const payNow = async (invoiceId) => {
    setPaying(invoiceId)
    try {
      const res = await api.post(`/payments/paystack/initialize/${invoiceId}`)
      // Redirect to Paystack checkout (card / MTN MoMo / Telecel Cash / AT Money)
      window.location.href = res.data.authorizationUrl
    } catch (err) {
      alert(err.response?.data?.message || 'Could not start payment. Please try again or contact the school.')
      setPaying(null)
    }
  }

  return (
    <div className="card overflow-hidden">
      <table className="w-full">
        <thead className="bg-black/3"><tr><th className="th">Term</th><th className="th">Due</th><th className="th">Paid</th><th className="th">Status</th><th className="th text-right">Action</th></tr></thead>
        <tbody>
          {invoices.length === 0 ? (
            <tr><td className="td text-center py-6 text-ink/50" colSpan="5">No invoices</td></tr>
          ) : invoices.map((inv) => {
            const balance = Number(inv.amountDue) - Number(inv.amountPaid)
            return (
              <tr key={inv.id}>
                <td className="td">{inv.term} {inv.academicYear}</td>
                <td className="td font-semibold">₵{Number(inv.amountDue).toLocaleString()}</td>
                <td className="td">₵{Number(inv.amountPaid).toLocaleString()}</td>
                <td className="td"><span className={`badge ${inv.status === 'PAID' ? 'bg-leaf/20 text-leaf' : 'bg-rust/20 text-rust'}`}>{inv.status}</span></td>
                <td className="td text-right">
                  {balance > 0 ? (
                    <button onClick={() => payNow(inv.id)} disabled={paying === inv.id}
                      className="btn-primary !py-1.5 !px-3 text-xs">
                      {paying === inv.id ? 'Redirecting...' : `Pay ₵${balance.toLocaleString()}`}
                    </button>
                  ) : (
                    <span className="text-xs text-leaf font-semibold">Settled ✓</span>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <p className="p-4 text-xs text-ink/50 border-t border-black/5">
        Secure payment via Paystack — supports MTN Mobile Money, Telecel Cash, AT Money & bank cards.
      </p>
    </div>
  )
}

function ResultsTable({ results }) {
  return (
    <div className="card overflow-hidden">
      <table className="w-full">
        <thead className="bg-black/3"><tr><th className="th">Exam</th><th className="th">Subject</th><th className="th">Score</th><th className="th">Grade</th></tr></thead>
        <tbody>
          {results.length === 0 ? (
            <tr><td className="td text-center py-6 text-ink/50" colSpan="4">No published results yet</td></tr>
          ) : results.map((r) => (
            <tr key={r.id}>
              <td className="td">{r.exam?.name}</td>
              <td className="td">{r.exam?.subject?.name || '—'}</td>
              <td className="td font-semibold">{r.score}</td>
              <td className="td"><span className="badge bg-brand-50 text-brand-600">{r.grade}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
