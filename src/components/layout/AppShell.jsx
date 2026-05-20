import { useState, useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Menu, Bell } from 'lucide-react'
import { Link } from 'react-router-dom'
import { StaffSidebar } from './StaffSidebar'
import { CustomerSidebar } from './CustomerSidebar'
import { useAuth } from '@/context/AuthContext'
import { useNotifications } from '@/context/NotificationContext'
import { BANK_NAME } from '@/config/constants'

const STAFF_TITLES = {
  '/staff/dashboard':'Dashboard', '/staff/applications':'Customer Applications',
  '/staff/customers':'Customer Management', '/staff/accounts':'Account Management',
  '/staff/send-money':'Send Money', '/staff/transactions':'Transaction Monitoring',
  '/staff/kyc':'KYC Review', '/staff/loans':'Loan Management',
  '/staff/notifications':'Notifications', '/staff/audit-logs':'Audit Logs',
  '/staff/settings':'Bank Settings', '/staff/admin':'Staff Administration',
}
const CUSTOMER_TITLES = {
  '/customer/dashboard':'My Dashboard', '/customer/accounts':'My Accounts',
  '/customer/transfer':'Transfer Money', '/customer/transactions':'Transaction History',
  '/customer/portfolio':'Portfolio', '/customer/loans':'My Loans',
  '/customer/kyc':'KYC Status', '/customer/notifications':'Notifications',
  '/customer/statements':'Statements', '/customer/profile':'Profile',
}

export function AppShell() {
  const { staff, customer } = useAuth()
  const { unreadCount } = useNotifications()
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  useEffect(() => setMobileOpen(false), [location.pathname])

  const isStaff    = !!staff
  const titles     = isStaff ? STAFF_TITLES : CUSTOMER_TITLES
  const notifPath  = isStaff ? '/staff/notifications' : '/customer/notifications'
  const title      = titles[location.pathname] || BANK_NAME
  const SidebarComp = isStaff ? StaffSidebar : CustomerSidebar

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      {/* Desktop sidebar */}
      <div className="hidden md:flex flex-col w-64 flex-shrink-0"><SidebarComp /></div>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden" onClick={() => setMobileOpen(false)}>
          <div className="absolute inset-0 bg-black/30 backdrop-blur-sm"/>
          <div className="absolute left-0 top-0 h-full w-64 animate-slide-up" onClick={e => e.stopPropagation()}>
            <SidebarComp onMobileClose={() => setMobileOpen(false)}/>
          </div>
        </div>
      )}

      {/* Main */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <header className="h-16 bg-white border-b border-gray-100 flex items-center px-4 md:px-6 gap-4 flex-shrink-0">
          <button onClick={() => setMobileOpen(true)} className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 md:hidden"><Menu className="h-5 w-5"/></button>
          <div className="flex-1 min-w-0">
            <h1 className="text-base font-semibold text-gray-900 truncate">{title}</h1>
            <p className="text-xs text-gray-400 hidden sm:block">{BANK_NAME} — {isStaff ? 'Staff Portal' : 'Customer Portal'}</p>
          </div>
          <Link to={notifPath} className="relative p-2 rounded-xl text-gray-500 hover:bg-gray-100 transition-colors">
            <Bell className="h-5 w-5"/>
            {unreadCount > 0 && <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-xs font-semibold text-white leading-none">{unreadCount > 9 ? '9+' : unreadCount}</span>}
          </Link>
          <div className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
            <span className="text-sm font-semibold text-white">
              {(staff?.name || customer?.fullName)?.charAt(0)?.toUpperCase() || '?'}
            </span>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-4 md:p-6 animate-fade-in"><Outlet /></main>
      </div>
    </div>
  )
}
