import { useState } from 'react'
import MainLayout from '../layouts/MainLayout'
import api from '../api/axios'
import { Calendar } from 'lucide-react'

export default function AttendancePage() {
  const [classId, setClassId] = useState('')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [attendance, setAttendance] = useState([])

  const handleMark = async () => {
    if (!classId) {
      alert('Please select a class')
      return
    }
    try {
      const res = await api.get(`/attendance/class/${classId}?date=${date}`)
      setAttendance(res.data)
    } catch (err) {
      console.error('Failed to fetch attendance:', err)
    }
  }

  return (
    <MainLayout title="Attendance" subtitle="Mark and track student attendance">
      <div className="card p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="label">Select Class</label>
            <input type="number" className="input" placeholder="Class ID" value={classId} onChange={(e) => setClassId(e.target.value)} />
          </div>
          <div>
            <label className="label">Date</label>
            <input type="date" className="input" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div className="flex items-end">
            <button onClick={handleMark} className="btn-primary w-full">
              <Calendar size={18} /> Load Attendance
            </button>
          </div>
        </div>

        {attendance.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-black/3">
                <tr>
                  <th className="th">Student</th>
                  <th className="th">Status</th>
                </tr>
              </thead>
              <tbody>
                {attendance.map((a) => (
                  <tr key={a.id} className="hover:bg-black/2">
                    <td className="td">{a.student?.firstName} {a.student?.lastName}</td>
                    <td className="td"><span className="badge bg-leaf/20 text-leaf">{a.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </MainLayout>
  )
}
