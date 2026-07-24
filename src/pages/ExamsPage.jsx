import { useEffect, useState } from 'react'
import MainLayout from '../layouts/MainLayout'
import api from '../api/axios'
import { Plus } from 'lucide-react'

export default function ExamsPage() {
  const [exams, setExams] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchExams()
  }, [])

  const fetchExams = async () => {
    try {
      const res = await api.get('/exams')
      setExams(res.data)
    } catch (err) {
      console.error('Failed to fetch exams:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <MainLayout
      title="Exams & Results"
      subtitle="Manage examinations and student results"
      actions={<button className="btn-primary"><Plus size={18} /> Create Exam</button>}
    >
      <div className="card overflow-hidden">
        <table className="w-full">
          <thead className="bg-black/3">
            <tr>
              <th className="th">Exam Name</th>
              <th className="th">Class</th>
              <th className="th">Subject</th>
              <th className="th">Date</th>
              <th className="th">Status</th>
            </tr>
          </thead>
          <tbody>
            {loading ? <tr><td className="td text-center py-8" colSpan="5">Loading...</td></tr> : exams.length === 0 ? <tr><td className="td text-center py-8 text-ink/50" colSpan="5">No exams found</td></tr> : exams.map((exam) => (
              <tr key={exam.id} className="hover:bg-black/2">
                <td className="td font-semibold">{exam.name}</td>
                <td className="td">{exam.schoolClass?.name || '—'}</td>
                <td className="td">{exam.subject?.name || '—'}</td>
                <td className="td text-sm">{exam.examDate}</td>
                <td className="td"><span className="badge bg-leaf/20 text-leaf">{exam.published ? 'Published' : 'Draft'}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </MainLayout>
  )
}
