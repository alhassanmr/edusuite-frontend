import { createContext, useContext, useState, useCallback } from 'react'
import api from '../api/axios'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('edusuite_user')
    return stored ? JSON.parse(stored) : null
  })
  const [school, setSchool] = useState(() => {
    const stored = localStorage.getItem('edusuite_school')
    return stored ? JSON.parse(stored) : null
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const registerSchool = useCallback(async (schoolData) => {
    setLoading(true)
    setError(null)
    try {
      const res = await api.post('/auth/schools/register', schoolData)
      const { token, schoolId, schoolName, schoolSlug, adminUsername } = res.data
      localStorage.setItem('edusuite_token', token)
      const userProfile = {
        username: adminUsername,
        fullName: schoolData.adminFullName || adminUsername,
        role: 'ADMIN',
        schoolId,
        schoolName,
        schoolSlug,
      }
      localStorage.setItem('edusuite_user', JSON.stringify(userProfile))
      localStorage.setItem('edusuite_school', JSON.stringify({ id: schoolId, name: schoolName, slug: schoolSlug }))
      setUser(userProfile)
      setSchool({ id: schoolId, name: schoolName, slug: schoolSlug })
      return true
    } catch (err) {
      setError(err.response?.data?.message || 'School registration failed')
      return false
    } finally {
      setLoading(false)
    }
  }, [])

  const login = useCallback(async (username, password) => {
    setLoading(true)
    setError(null)
    try {
      const res = await api.post('/auth/login', { username, password })
      const { token, schoolId, schoolName, schoolSlug, ...profile } = res.data
      localStorage.setItem('edusuite_token', token)
      localStorage.setItem('edusuite_user', JSON.stringify({ ...profile, schoolId, schoolName, schoolSlug }))
      localStorage.setItem('edusuite_school', JSON.stringify({ id: schoolId, name: schoolName, slug: schoolSlug }))
      setUser({ ...profile, schoolId, schoolName, schoolSlug })
      setSchool({ id: schoolId, name: schoolName, slug: schoolSlug })
      return true
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid username or password')
      return false
    } finally {
      setLoading(false)
    }
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('edusuite_token')
    localStorage.removeItem('edusuite_user')
    localStorage.removeItem('edusuite_school')
    setUser(null)
    setSchool(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, school, login, logout, registerSchool, loading, error }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
