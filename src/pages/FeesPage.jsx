import { useEffect, useState } from 'react'
import MainLayout from '../layouts/MainLayout'
import api from '../api/axios'
import { DollarSign, Plus } from 'lucide-react'

export default function FeesPage() {
  const [invoices, setInvoices] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchInvoices()
  }, [])

  const fetchInvoices = async () => {
    try {
      const res = await api.get('/fees/invoices')
      setInvoices(res.data)
    } catch (err) {
      console.error('Failed to fetch invoices:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <MainLayout
      title="Fees & Billing"
      subtitle="Manage student fee invoices"
      actions={<button className="btn-primary"><Plus size={18} /> New Invoice</button>}
    >
      <div className="card overflow-hidden">
        <table className="w-full">
          <thead className="bg-black/3">
            <tr>
              <th className="th">Student</th>
              <th className="th">Amount Due</th>
              <th className="th">Amount Paid</th>
              <th className="th">Status</th>
              <th className="th">Due Date</th>
            </tr>
          </thead>
          <tbody>
            {loading ? <tr><td className="td text-center py-8" colSpan="5">Loading...</td></tr> : invoices.length === 0 ? <tr><td className="td text-center py-8 text-ink/50" colSpan="5">No invoices found</td></tr> : invoices.map((inv) => (
              <tr key={inv.id} className="hover:bg-black/2">
                <td className="td">{inv.student?.firstName} {inv.student?.lastName}</td>
                <td className="td font-semibold">₵{inv.amountDue?.toLocaleString()}</td>
                <td className="td">₵{inv.amountPaid?.toLocaleString()}</td>
                <td className="td"><span className="badge bg-brand/20 text-brand">{inv.status}</span></td>
                <td className="td text-sm">{inv.dueDate}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </MainLayout>
  )
}
