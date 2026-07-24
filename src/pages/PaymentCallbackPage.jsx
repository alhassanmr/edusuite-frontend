import { useEffect, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import api from '../api/axios'
import { CheckCircle, XCircle, Loader } from 'lucide-react'

export default function PaymentCallbackPage() {
  const [params] = useSearchParams()
  const reference = params.get('reference') || params.get('trxref')
  const [state, setState] = useState({ loading: true })

  useEffect(() => {
    if (!reference) {
      setState({ loading: false, success: false, message: 'No payment reference found.' })
      return
    }
    api.get(`/payments/paystack/verify/${reference}`)
      .then((res) => setState({
        loading: false,
        success: res.data.status === 'success',
        message: res.data.message,
        amount: res.data.amount,
        channel: res.data.channel,
      }))
      .catch((err) => setState({
        loading: false, success: false,
        message: err.response?.data?.message || 'Verification failed. If you were charged, contact the school office with your reference: ' + reference,
      }))
  }, [reference])

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center p-4">
      <div className="card p-8 max-w-md w-full text-center space-y-4">
        {state.loading ? (
          <>
            <Loader size={56} className="mx-auto text-brand-600 animate-spin" />
            <h1 className="text-xl font-display font-bold">Confirming payment...</h1>
            <p className="text-sm text-ink/60">Please wait, do not close this page.</p>
          </>
        ) : state.success ? (
          <>
            <CheckCircle size={56} className="mx-auto text-leaf" />
            <h1 className="text-xl font-display font-bold">Payment Successful!</h1>
            {state.amount && <p className="text-3xl font-display font-bold text-leaf">₵{Number(state.amount).toLocaleString()}</p>}
            <p className="text-sm text-ink/60">{state.message}</p>
            {state.channel && <p className="text-xs text-ink/50">Paid via {state.channel.replace('_', ' ')}</p>}
            <Link to="/" className="btn-primary justify-center w-full">Back to Portal</Link>
          </>
        ) : (
          <>
            <XCircle size={56} className="mx-auto text-rust" />
            <h1 className="text-xl font-display font-bold">Payment Not Completed</h1>
            <p className="text-sm text-ink/60">{state.message}</p>
            <Link to="/" className="btn-secondary justify-center w-full">Back to Portal</Link>
          </>
        )}
        {reference && <p className="text-xs text-ink/40 font-mono pt-2">Ref: {reference}</p>}
      </div>
    </div>
  )
}
