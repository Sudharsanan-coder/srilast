import { NavLink, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Users, CreditCard, ArrowRightLeft, History, Bell, FileText, ShieldCheck, LogOut, Building2, Plus, ChevronRight, TrendingUp, Landmark, UserCheck, ClipboardList, Settings, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/cn'
import { useAuth } from '@/context/AuthContext'
import { useNotifications } from '@/context/NotificationContext'
import { BANK_NAME, theme } from '@/config/constants'
import { toast } from 'sonner'

const NAV = [
  { label:'Dashboard',        icon:LayoutDashboard, path:'/staff/dashboard',     roles:['teller','manager','admin'] },
  { label:'Applications',     icon:ClipboardList,   path:'/staff/applications',  roles:['manager','admin'] },
  { label:'Customers',        icon:Users,           path:'/staff/customers',     roles:['teller','manager','admin'] },
  { label:'Accounts',         icon:CreditCard,      path:'/staff/accounts',      roles:['teller','manager','admin'] },
  { label:'Send Money',       icon:ArrowRightLeft,  path:'/staff/send-money',    roles:['teller','manager','admin'] },
  { label:'Transactions',     icon:History,         path:'/staff/transactions',  roles:['teller','manager','admin'] },
  { label:'KYC Review',       icon:AlertCircle,     path:'/staff/kyc',           roles:['manager','admin'] },
  { label:'Loans',            icon:Landmark,        path:'/staff/loans',         roles:['manager','admin'] },
  { label:'Notifications',    icon:Bell,            path:'/staff/notifications', roles:['teller','manager','admin'], badge:true },
  { label:'Audit Logs',       icon:FileText,        path:'/staff/audit-logs',    roles:['manager','admin'] },
  { label:'Bank Settings',    icon:Settings,        path:'/staff/settings',      roles:['admin'] },
  { label:'Staff Admin',      icon:ShieldCheck,     path:'/staff/admin',         roles:['admin'] },
]

export function StaffSidebar({ onMobileClose }) {
  const { staff, logout, isAdmin, isManager } = useAuth()
  const { unreadCount } = useNotifications()
  const navigate = useNavigate()

  const hasRole = roles => {
    if (!staff?.role) return false
    if (roles.includes('admin') && isAdmin) return true
    if (roles.includes('manager') && isManager) return true
    if (roles.includes('teller')) return true
    return false
  }

  const handleLogout = async () => { await logout(); toast.success('Signed out'); navigate('/login') }

  return (
    <aside className={cn('flex flex-col h-full bg-gradient-to-b', theme.grad)}>
      <div className="px-6 py-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0"><Building2 className="h-5 w-5 text-white"/></div>
          <div className="min-w-0"><p className="text-white font-semibold text-sm truncate">{BANK_NAME}</p><p className="text-white/60 text-xs">Staff Portal</p></div>
        </div>
      </div>
      <div className="px-4 pt-4">
        <NavLink to="/staff/applications" onClick={onMobileClose} className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-sm font-medium transition-colors">
          <Plus className="h-4 w-4"/>Review Requests
        </NavLink>
      </div>
      <nav className="flex-1 px-4 py-4 space-y-0.5 overflow-y-auto">
        {NAV.filter(item => hasRole(item.roles)).map(item => (
          <NavLink key={item.path} to={item.path} onClick={onMobileClose}
            className={({isActive}) => cn('flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 relative',
              isActive ? 'bg-white/20 text-white shadow-sm' : 'text-white/70 hover:text-white hover:bg-white/10')}
          >
            {({isActive}) => (<>
              <item.icon className={cn('h-4 w-4 flex-shrink-0', isActive?'text-white':'text-white/70')}/>
              <span className="flex-1 truncate">{item.label}</span>
              {item.badge && unreadCount>0 && <span className="ml-auto flex h-5 w-5 items-center justify-center rounded-full bg-red-400 text-xs font-semibold text-white">{unreadCount>9?'9+':unreadCount}</span>}
              {isActive && <ChevronRight className="h-3.5 w-3.5 text-white/60 ml-auto"/>}
            </>)}
          </NavLink>
        ))}
      </nav>
      <div className="px-4 py-4 border-t border-white/10">
        {staff && <div className="flex items-center gap-3 px-3 py-2 mb-2 rounded-xl bg-white/10">
          <div className="h-8 w-8 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0"><span className="text-sm font-semibold text-white">{staff.name?.charAt(0)?.toUpperCase()}</span></div>
          <div className="min-w-0 flex-1"><p className="text-white text-xs font-semibold truncate">{staff.name}</p><p className="text-white/50 text-xs capitalize">{staff.role}</p></div>
        </div>}
        <button onClick={handleLogout} className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-white/70 hover:text-white hover:bg-white/10 transition-colors text-sm font-medium">
          <LogOut className="h-4 w-4 flex-shrink-0"/><span>Sign Out</span>
        </button>
      </div>
    </aside>
  )
}
