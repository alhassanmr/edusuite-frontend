import { useEffect, useState } from 'react'
import MainLayout from '../layouts/MainLayout'
import api from '../api/axios'
import { Plus, X, HandCoins } from 'lucide-react'

export default function FeesPage() {
  const [invoices, setInvoices] = useState([])
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [payingInvoice, setPayingInvoice] = useState(null)
  const [form, setForm] = useState({ studentId: '', term: 'Term 1', academicYear: '2025/2026', amountDue: '', dueDate: '' })
  const [payForm, setPayForm] = useState({ amount: '', method: 'CASH', reference: '' })

  useEffect(() => {
    fetchInvoices()
    api.get('/students').then((r) => setStudents(r.data)).catch(() => {})
  }, [])

  const fetchInvoices = async () => {
    try {
      setLoading(true)
      const res = await api.get('/fees/invoices')
      setInvoices(res.data)
    } catch (err) { console.error(err) } finally { setLoading(false) }
  }

  const createInvoice = async (e) => {
    e.preventDefault()
    try {
      await api.post('/fees/invoices', {
        student: { id: Number(form.studentId) },
        term: form.term,
        academicYear: form.academicYear,
        amountDue: Number(form.amountDue),
        dueDate: form.dueDate || null,
      })
      setShowCreate(false)
      setForm({ studentId: '', term: 'Term 1', academicYear: '2025/2026', amountDue: '', dueDate: '' })
      fetchInvoices()
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create invoice')
    }
  }

  const recordPayment = async (e) => {
    e.preventDefault()
    try {
      await api.post(`/fees/invoices/${payingInvoice.id}/payments`, {
        amount: Number(payForm.amount),
        method: payForm.method,
        reference: payForm.reference,
      })
      setPayingInvoice(null)
      setPayForm({ amount: '', method: 'CASH', reference: '' })
      fetchInvoices()
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to record payment')
    }
  }

  const statusColor = (s) => s === 'PAID' ? 'bg-leaf/20 text-leaf'
    : s === 'PARTIALLY_PAID' ? 'bg-gold-400/20 text-gold-500' : 'bg-rust/20 text-rust'

  return (
    <MainLayout
      title="Fees & Billing"
      subtitle="Invoices, payments & balances — parents are notified automatically"
      actions={<button onClick={() => setShowCreate(true)} className="btn-primary"><Plus size={18} /> New Invoice</button>}
    >
      <div className="card overflow-hidden">
        <table className="w-full">
          <thead className="bg-black/3">
            <tr><th className="th">Student</th><th className="th">Term</th><th className="th">Due</th><th className="th">Paid</th><th className="th">Status</th><th className="th text-right">Action</th></tr>
          </thead>
          <tbody>
            {loading ? <tr><td className="td text-center py-8" colSpan="6">Loading...</td></tr>
              : invoices.length === 0 ? <tr><td className="td text-center py-8 text-ink/50" colSpan="6">No invoices yet</td></tr>
              : invoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-black/2">
                  <td className="td font-semibold">{inv.student?.firstName} {inv.student?.lastName}</td>
                  <td className="td text-sm">{inv.term} {inv.academicYear}</td>
                  <td className="td font-semibold">₵{Number(inv.amountDue).toLocaleString()}</td>
                  <td className="td">₵{Number(inv.amountPaid).toLocaleString()}</td>
                  <td className="td"><span className={`badge ${statusColor(inv.status)}`}>{inv.status}</span></td>
                  <td className="td text-right">
                    {inv.status !== 'PAID' && (
                      <button onClick={() => { setPayingInvoice(inv); setPayForm({ ...payForm, amount: Number(inv.amountDue) - Number(inv.amountPaid) }) }}
                        className="btn-secondary !py-1.5 !px-3 text-xs">
                        <HandCoins size={14} /> Record Payment
                      </button>
                    )}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {/* Create Invoice Modal */}
      {showCreate && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="card w-full max-w-md">
            <div className="flex justify-between items-center p-6 border-b border-black/10">
              <h2 className="text-xl font-bold">New Fee Invoice</h2>
              <button onClick={() => setShowCreate(false)} className="p-2 hover:bg-black/5 rounded"><X size={20} /></button>
            </div>
            <form onSubmit={createInvoice} className="p-6 space-y-4">
              <div>
                <label className="label">Student *</label>
                <select className="input" value={form.studentId} onChange={(e) => setForm({...form, studentId: e.target.value})} required>
                  <option value="">Select student...</option>
                  {students.map((s) => <option key={s.id} value={s.id}>{s.firstName} {s.lastName} ({s.admissionNumber})</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Term</label>
                  <select className="input" value={form.term} onChange={(e) => setForm({...form, term: e.target.value})}>
                    <option>Term 1</option><option>Term 2</option><option>Term 3</option>
                  </select>
                </div>
                <div>
                  <label className="label">Academic Year</label>
                  <input type="text" className="input" value={form.academicYear} onChange={(e) => setForm({...form, academicYear: e.target.value})} />
                </div>
              </div>
              <div>
                <label className="label">Amount (₵) *</label>
                <input type="number" step="0.01" min="1" className="input" placeholder="1500.00" value={form.amountDue} onChange={(e) => setForm({...form, amountDue: e.target.value})} required />
              </div>
              <div>
                <label className="label">Due Date</label>
                <input type="date" className="input" value={form.dueDate} onChange={(e) => setForm({...form, dueDate: e.target.value})} />
              </div>
              <p className="text-xs text-ink/50">The linked parent will receive an SMS/email about this invoice automatically.</p>
              <div className="flex gap-3 pt-4 border-t border-black/10">
                <button type="button" onClick={() => setShowCreate(false)} className="flex-1 btn-secondary">Cancel</button>
                <button type="submit" className="flex-1 btn-primary">Create & Notify</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Record Payment Modal */}
      {payingInvoice && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="card w-full max-w-md">
            <div className="flex justify-between items-center p-6 border-b border-black/10">
              <h2 className="text-xl font-bold">Record Payment</h2>
              <button onClick={() => setPayingInvoice(null)} className="p-2 hover:bg-black/5 rounded"><X size={20} /></button>
            </div>
            <form onSubmit={recordPayment} className="p-6 space-y-4">
              <p className="text-sm text-ink/70">
                {payingInvoice.student?.firstName} {payingInvoice.student?.lastName} — outstanding:
                <strong> ₵{(Number(payingInvoice.amountDue) - Number(payingInvoice.amountPaid)).toLocaleString()}</strong>
              </p>
              <div>
                <label className="label">Amount Received (₵) *</label>
                <input type="number" step="0.01" min="0.01" className="input" value={payForm.amount} onChange={(e) => setPayForm({...payForm, amount: e.target.value})} required />
              </div>
              <div>
                <label className="label">Method</label>
                <select className="input" value={payForm.method} onChange={(e) => setPayForm({...payForm, method: e.target.value})}>
                  <option value="CASH">Cash</option>
                  <option value="MOBILE_MONEY">Mobile Money</option>
                  <option value="BANK_TRANSFER">Bank Transfer</option>
                  <option value="CHEQUE">Cheque</option>
                </select>
              </div>
              <div>
                <label className="label">Reference (optional)</label>
                <input type="text" className="input" placeholder="MoMo TXN ID, cheque no..." value={payForm.reference} onChange={(e) => setPayForm({...payForm, reference: e.target.value})} />
              </div>
              <p className="text-xs text-ink/50">A payment receipt will be sent to the parent automatically.</p>
              <div className="flex gap-3 pt-4 border-t border-black/10">
                <button type="button" onClick={() => setPayingInvoice(null)} className="flex-1 btn-secondary">Cancel</button>
                <button type="submit" className="flex-1 btn-primary">Record & Send Receipt</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </MainLayout>
  )
}
