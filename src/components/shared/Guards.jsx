import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'

function Spinner() {
  return (
    <div className="flex items-center justify-center h-screen bg-slate-50">
      <div className="flex flex-col items-center gap-3">
        <div className="h-10 w-10 rounded-full border-4 border-blue-600 border-t-transparent animate-spin"/>
        <p className="text-sm text-gray-500 font-medium">Loading…</p>
      </div>
    </div>
  )
}

export function StaffRoute({ children }) {
  const { user, staff, loading } = useAuth()
  const location = useLocation()
  if (loading) return <Spinner/>
  if (!user || !staff) return <Navigate to="/login" state={{ from: location }} replace/>
  return children
}

export function CustomerRoute({ children }) {
  const { user, customer, loading } = useAuth()
  const location = useLocation()
  if (loading) return <Spinner/>
  if (!user || !customer) return <Navigate to="/login" state={{ from: location }} replace/>
  return children
}

export function ManagerRoute({ children }) {
  const { isManager, loading } = useAuth()
  if (loading) return <Spinner/>
  if (!isManager) return <Navigate to="/staff/dashboard" replace/>
  return children
}

export function AdminRoute({ children }) {
  const { isAdmin, loading } = useAuth()
  if (loading) return <Spinner/>
  if (!isAdmin) return <Navigate to="/staff/dashboard" replace/>
  return children
}

export function PublicRoute({ children }) {
  const { user, staff, customer, loading } = useAuth()
  if (loading) return <Spinner/>
  if (user && staff) return <Navigate to="/staff/dashboard" replace/>
  if (user && customer) return <Navigate to="/customer/dashboard" replace/>
  return children
}
