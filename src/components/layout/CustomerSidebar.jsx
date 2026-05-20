import { NavLink, useNavigate } from 'react-router-dom'
import { LayoutDashboard, CreditCard, ArrowRightLeft, History, Bell, Landmark, TrendingUp, User, LogOut, ChevronRight, FileText, Shield } from 'lucide-react'
import { cn } from '@/lib/cn'
import { useAuth } from '@/context/AuthContext'
import { useNotifications } from '@/context/NotificationContext'
import { BANK_NAME, theme } from '@/config/constants'
import { toast } from 'sonner'

const NAV = [
  { label:'Dashboard',    icon:LayoutDashboard, path:'/customer/dashboard' },
  { label:'My Accounts',  icon:CreditCard,      path:'/customer/accounts' },
  { label:'Transfer',     icon:ArrowRightLeft,  path:'/customer/transfer' },
  { label:'Transactions', icon:History,         path:'/customer/transactions' },
  { label:'Portfolio',    icon:TrendingUp,      path:'/customer/portfolio' },
  { label:'Loans',        icon:Landmark,        path:'/customer/loans' },
  { label:'KYC Status',   icon:Shield,          path:'/customer/kyc' },
  { label:'Notifications',icon:Bell,            path:'/customer/notifications', badge:true },
  { label:'Statements',   icon:FileText,        path:'/customer/statements' },
  { label:'Profile',      icon:User,            path:'/customer/profile' },
]

export function CustomerSidebar({ onMobileClose }) {
  const { customer, logout } = useAuth()
  const { unreadCount } = useNotifications()
  const navigate = useNavigate()
  const handleLogout = async () => { await logout(); toast.success('Signed out'); navigate('/login') }

  return (
    <aside className={cn('flex flex-col h-full bg-gradient-to-b', theme.grad)}>
      <div className="px-6 py-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-white/20 flex items-center justify-center"><CreditCard className="h-5 w-5 text-white"/></div>
          <div><p className="text-white font-semibold text-sm">{BANK_NAME}</p><p className="text-white/60 text-xs">My Banking</p></div>
        </div>
      </div>
      <nav className="flex-1 px-4 py-4 space-y-0.5 overflow-y-auto">
        {NAV.map(item => (
          <NavLink key={item.path} to={item.path} onClick={onMobileClose}
            className={({isActive}) => cn('flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all relative',
              isActive ? 'bg-white/20 text-white' : 'text-white/70 hover:text-white hover:bg-white/10')}
          >
            {({isActive}) => (<>
              <item.icon className={cn('h-4 w-4 flex-shrink-0', isActive?'text-white':'text-white/70')}/>
              <span className="flex-1 truncate">{item.label}</span>
              {item.badge && unreadCount>0 && <span className="ml-auto flex h-5 w-5 items-center justify-center rounded-full bg-red-400 text-xs font-semibold text-white">{unreadCount>9?'9+':unreadCount}</span>}
            </>)}
          </NavLink>
        ))}
      </nav>
      <div className="px-4 py-4 border-t border-white/10">
        {customer && <div className="flex items-center gap-3 px-3 py-2 mb-2 rounded-xl bg-white/10">
          <div className="h-8 w-8 rounded-full bg-white/20 flex items-center justify-center"><span className="text-sm font-semibold text-white">{customer.fullName?.charAt(0)?.toUpperCase()}</span></div>
          <div className="min-w-0 flex-1"><p className="text-white text-xs font-semibold truncate">{customer.fullName}</p><p className="text-white/50 text-xs">Customer</p></div>
        </div>}
        <button onClick={handleLogout} className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-white/70 hover:text-white hover:bg-white/10 text-sm font-medium">
          <LogOut className="h-4 w-4"/><span>Sign Out</span>
        </button>
      </div>
    </aside>
  )
}
