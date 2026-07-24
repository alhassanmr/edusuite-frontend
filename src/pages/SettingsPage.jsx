import { useEffect, useState } from 'react'
import MainLayout from '../layouts/MainLayout'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import { Landmark, CheckCircle, AlertCircle } from 'lucide-react'

export default function SettingsPage() {
  const { school } = useAuth()
  const [formData, setFormData] = useState(school || {})

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await api.put('/school/settings', formData)
      alert('School settings updated')
    } catch (err) {
      alert(err.response?.data?.message || 'Update failed')
    }
  }

  return (
    <MainLayout title="Settings" subtitle="School configuration">
      <div className="space-y-8 max-w-2xl">
        {/* School info */}
        <div className="card p-8">
          <h2 className="text-lg font-display font-bold mb-6">School Settings</h2>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="label">School Name</label>
              <input type="text" className="input" value={formData.name || ''} onChange={(e) => setFormData({...formData, name: e.target.value})} />
            </div>
            <div>
              <label className="label">Contact Email</label>
              <input type="email" className="input" value={formData.contactEmail || ''} onChange={(e) => setFormData({...formData, contactEmail: e.target.value})} />
            </div>
            <div>
              <label className="label">Phone</label>
              <input type="tel" className="input" value={formData.phone || ''} onChange={(e) => setFormData({...formData, phone: e.target.value})} />
            </div>
            <button type="submit" className="btn-primary">Save Changes</button>
          </form>
        </div>

        {/* Payment settlement */}
        <SettlementSection />
      </div>
    </MainLayout>
  )
}

function SettlementSection() {
  const [status, setStatus] = useState(null)
  const [banks, setBanks] = useState([])
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState(null)
  const [form, setForm] = useState({ bankCode: '', bankName: '', accountNumber: '', accountName: '' })

  useEffect(() => {
    api.get('/school/settlement').then((r) => setStatus(r.data)).catch(() => setStatus({ configured: false }))
    api.get('/school/settlement/banks?currency=GHS')
      .then((r) => setBanks(Array.isArray(r.data) ? r.data : []))
      .catch(() => setBanks([]))
  }, [])

  const handleBankChange = (e) => {
    const code = e.target.value
    const bank = banks.find((b) => b.code === code)
    setForm({ ...form, bankCode: code, bankName: bank?.name || '' })
  }

  const submit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setMessage(null)
    try {
      const res = await api.post('/school/settlement', form)
      setMessage({ ok: true, text: res.data.message })
      setStatus({ ...status, configured: true, bankName: form.bankName })
    } catch (err) {
      setMessage({ ok: false, text: err.response?.data?.message || 'Could not save settlement account. Check the details and try again.' })
    } finally {
      setSaving(false)
    }
  }

  // Group mobile money separately for clarity
  const momo = banks.filter((b) => b.type === 'mobile_money')
  const bankList = banks.filter((b) => b.type !== 'mobile_money')

  return (
    <div className="card p-8">
      <div className="flex items-center gap-3 mb-2">
        <Landmark size={22} className="text-brand-600" />
        <h2 className="text-lg font-display font-bold">Fee Payments — Settlement Account</h2>
      </div>
      <p className="text-sm text-ink/60 mb-6">
        Parents' online payments are deposited <strong>directly into your school's own account</strong> by
        Paystack — EduSuite never holds your money. Enter where you want to receive payments.
      </p>

      {status?.configured && (
        <div className="flex gap-3 p-4 bg-leaf/10 border border-leaf/30 rounded-lg mb-6">
          <CheckCircle size={20} className="text-leaf flex-shrink-0" />
          <div className="text-sm">
            <p className="font-semibold text-leaf">Online payments active</p>
            <p className="text-ink/70">Settling to {status.bankName} {status.accountNumber} · Platform fee: {status.platformFeePercent}%</p>
          </div>
        </div>
      )}

      {message && (
        <div className={`flex gap-3 p-4 rounded-lg mb-6 border ${message.ok ? 'bg-leaf/10 border-leaf/30' : 'bg-rust/10 border-rust/30'}`}>
          {message.ok ? <CheckCircle size={20} className="text-leaf flex-shrink-0" /> : <AlertCircle size={20} className="text-rust flex-shrink-0" />}
          <p className="text-sm">{message.text}</p>
        </div>
      )}

      <form onSubmit={submit} className="space-y-5">
        <div>
          <label className="label">Bank or Mobile Money Provider *</label>
          <select className="input" value={form.bankCode} onChange={handleBankChange} required>
            <option value="">Select where you want to receive money...</option>
            {momo.length > 0 && (
              <optgroup label="Mobile Money">
                {momo.map((b) => <option key={b.code} value={b.code}>{b.name}</option>)}
              </optgroup>
            )}
            <optgroup label="Banks">
              {bankList.map((b) => <option key={b.code} value={b.code}>{b.name}</option>)}
            </optgroup>
          </select>
        </div>
        <div>
          <label className="label">Account / MoMo Number *</label>
          <input type="text" className="input" placeholder="e.g. 0241234567 or bank account number"
            value={form.accountNumber} onChange={(e) => setForm({ ...form, accountNumber: e.target.value })} required />
        </div>
        <div>
          <label className="label">Account Name *</label>
          <input type="text" className="input" placeholder="Must match the account holder name"
            value={form.accountName} onChange={(e) => setForm({ ...form, accountName: e.target.value })} required />
        </div>
        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? 'Verifying with Paystack...' : status?.configured ? 'Update Settlement Account' : 'Activate Online Payments'}
        </button>
      </form>
    </div>
  )
}
