import { useEffect, useState } from 'react'
import MainLayout from '../layouts/MainLayout'
import api from '../api/axios'
import { Plus, X } from 'lucide-react'

export default function NoticesPage() {
  const [notices, setNotices] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [formData, setFormData] = useState({ title: '', content: '', audience: 'ALL' })

  useEffect(() => {
    fetchNotices()
  }, [])

  const fetchNotices = async () => {
    try {
      const res = await api.get('/notices')
      setNotices(res.data)
    } catch (err) {
      console.error('Failed to fetch notices:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await api.post('/notices', formData)
      setShowModal(false)
      setFormData({ title: '', content: '', audience: 'ALL' })
      fetchNotices()
    } catch (err) {
      alert('Failed to post notice')
    }
  }

  return (
    <MainLayout
      title="Notices & Announcements"
      subtitle="Communicate with school community"
      actions={<button onClick={() => setShowModal(true)} className="btn-primary"><Plus size={18} /> Post Notice</button>}
    >
      <div className="space-y-4">
        {loading ? (
          <div className="card p-8 text-center">Loading...</div>
        ) : notices.length === 0 ? (
          <div className="card p-8 text-center text-ink/50">No notices yet</div>
        ) : (
          notices.map((notice) => (
            <div key={notice.id} className="card p-6">
              <h3 className="font-bold text-lg">{notice.title}</h3>
              <p className="text-sm text-ink/60 mt-1">{notice.content}</p>
              <div className="flex justify-between items-center mt-4">
                <span className="badge bg-brand/20 text-brand">{notice.audience}</span>
                <p className="text-xs text-ink/50">by {notice.postedBy}</p>
              </div>
            </div>
          ))
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="card w-full max-w-md">
            <div className="flex justify-between p-6 border-b">
              <h2 className="text-xl font-bold">Post Notice</h2>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-black/5 rounded"><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <input type="text" placeholder="Title" className="input" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} required />
              <textarea placeholder="Message" className="input min-h-24" value={formData.content} onChange={(e) => setFormData({...formData, content: e.target.value})} required />
              <select className="input" value={formData.audience} onChange={(e) => setFormData({...formData, audience: e.target.value})}>
                <option>ALL</option>
                <option>TEACHERS</option>
                <option>PARENTS</option>
                <option>STUDENTS</option>
              </select>
              <div className="flex gap-3 pt-4 border-t">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 btn-secondary">Cancel</button>
                <button type="submit" className="flex-1 btn-primary">Post</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </MainLayout>
  )
}
