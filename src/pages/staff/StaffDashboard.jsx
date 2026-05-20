import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Users, CreditCard, Wallet, Landmark, Clock, ArrowRightLeft, ClipboardList, ChevronRight, ArrowUpRight, ArrowDownLeft, RefreshCw } from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts'
import { StatCard } from '@/components/ui/StatCard'
import { Card, CardHeader, CardContent } from '@/components/ui/Card'
import { Badge, getStatusBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { TableSkeleton } from '@/components/ui/Skeleton'
import { getSystemStats } from '@/services/staffService'
import { getApplications } from '@/services/customerService'
import { getAllTransactions } from '@/services/transactionService'
import { useAuth } from '@/context/AuthContext'
import { BANK_NAME } from '@/config/constants'
import { formatCurrency, formatDateTime } from '@/utils/formatters'
import { cn } from '@/lib/cn'

export default function StaffDashboard() {
  const { staff } = useAuth()
  const [stats, setStats] = useState(null)
  const [pending, setPending] = useState([])
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([getSystemStats(), getApplications('pending'), getAllTransactions()])
      .then(([s,p,t]) => { setStats(s); setPending(p); setTransactions(t) })
      .finally(() => setLoading(false))
  }, [])

  const recentTxns = transactions.slice(0,6)

  // Chart data — last 7 days
  const chartData = Array.from({length:7},(_,i) => {
    const d = new Date(); d.setDate(d.getDate()-6+i)
    const label = d.toLocaleDateString('en-IN',{weekday:'short'})
    const dayTxns = transactions.filter(t => {
      const td = t.createdAt?.toDate?.(); return td && td.toDateString()===d.toDateString()
    })
    const credits = dayTxns.filter(t=>t.direction==='credit').reduce((s,t)=>s+t.amount,0)
    const debits  = dayTxns.filter(t=>t.direction==='debit').reduce((s,t)=>s+t.amount,0)
    return { label, credits:credits/100, debits:debits/100 }
  })

  const greeting = ['morning','afternoon','evening'][Math.floor(new Date().getHours()/8)]

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Good {greeting}, {staff?.name?.split(' ')[0]}</h2>
          <p className="text-sm text-gray-500 mt-0.5">{BANK_NAME} · Operations Overview</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => window.location.reload()}><RefreshCw className="h-3.5 w-3.5"/>Refresh</Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard loading={loading} title="Total Deposits" value={formatCurrency(stats?.totalDeposits||0)} icon={<Wallet className="h-5 w-5"/>} iconBg="bg-blue-50" iconColor="text-blue-600"/>
        <StatCard loading={loading} title="Total Customers" value={(stats?.totalCustomers||0).toString()} icon={<Users className="h-5 w-5"/>} iconBg="bg-emerald-50" iconColor="text-emerald-600"/>
        <StatCard loading={loading} title="Active Loans" value={(stats?.activeLoans||0).toString()} subtitle={formatCurrency(stats?.totalLoanAmount||0)} icon={<Landmark className="h-5 w-5"/>} iconBg="bg-purple-50" iconColor="text-purple-600"/>
        <StatCard loading={loading} title="Pending Reviews" value={(pending.length).toString()} icon={<ClipboardList className="h-5 w-5"/>} iconBg="bg-amber-50" iconColor="text-amber-600"/>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
        {[
          { to:'/staff/applications', icon:ClipboardList, label:'Applications' },
          { to:'/staff/customers',    icon:Users,         label:'Customers' },
          { to:'/staff/accounts',     icon:CreditCard,    label:'Accounts' },
          { to:'/staff/send-money',   icon:ArrowRightLeft,label:'Send Money' },
          { to:'/staff/loans',        icon:Landmark,      label:'Loans' },
          { to:'/staff/kyc',          icon:Clock,         label:'KYC Review' },
        ].map(({ to, icon: Icon, label }) => (
          <Link key={to} to={to} className="flex flex-col items-center gap-2 p-4 rounded-2xl border border-gray-100 bg-white hover:shadow-card-md transition-all group text-center">
            <div className="p-2.5 rounded-xl bg-blue-50 group-hover:scale-110 transition-transform"><Icon className="h-4 w-4 text-blue-600"/></div>
            <span className="text-xs font-medium text-gray-700">{label}</span>
          </Link>
        ))}
      </div>

      {/* Charts + Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Transaction Volume Chart */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <h3 className="font-semibold text-gray-900">Transaction Volume</h3>
              <p className="text-xs text-gray-400 mt-0.5">Last 7 days — Credits vs Debits (₹)</p>
            </CardHeader>
            <CardContent>
              {loading ? <div className="skeleton h-48 rounded-xl"/> : (
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0"/>
                    <XAxis dataKey="label" tick={{ fontSize:11, fontFamily:'Poppins' }} axisLine={false} tickLine={false}/>
                    <YAxis tick={{ fontSize:11, fontFamily:'Poppins' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v}`}/>
                    <Tooltip formatter={v => [`₹${v.toLocaleString('en-IN')}`,'']} contentStyle={{ fontFamily:'Poppins', borderRadius:12, border:'1px solid #e5e7eb', boxShadow:'none' }}/>
                    <Bar dataKey="credits" fill="#10b981" radius={[4,4,0,0]} name="Credits"/>
                    <Bar dataKey="debits"  fill="#3b82f6" radius={[4,4,0,0]} name="Debits"/>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Pending Applications */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">Pending Reviews</h3>
              <Link to="/staff/applications" className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1">View all <ChevronRight className="h-3 w-3"/></Link>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? <div className="p-6"><TableSkeleton rows={4} cols={2}/></div> :
             pending.length === 0 ? <EmptyState title="No pending applications" description="All applications reviewed."/> : (
              <div className="divide-y divide-gray-50">
                {pending.slice(0,6).map(app => (
                  <div key={app.appId} className="flex items-center gap-3 px-5 py-3.5">
                    <div className="h-8 w-8 rounded-full bg-amber-50 flex items-center justify-center flex-shrink-0">
                      <span className="text-xs font-semibold text-amber-600">{app.fullName?.charAt(0)?.toUpperCase()}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{app.fullName}</p>
                      <p className="text-xs text-gray-400 capitalize">{app.accountType}</p>
                    </div>
                    <Badge variant="warning">Pending</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Transactions */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-gray-900">Recent Transactions</h3>
            <Link to="/staff/transactions" className="text-xs text-blue-600 flex items-center gap-1">View all <ChevronRight className="h-3 w-3"/></Link>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? <div className="p-6"><TableSkeleton rows={5} cols={5}/></div> :
           recentTxns.length === 0 ? <EmptyState title="No transactions yet"/> : (
            <div className="divide-y divide-gray-50">
              {recentTxns.map(txn => {
                const isCredit = txn.direction==='credit'
                const { variant, label } = getStatusBadge(txn.status)
                return (
                  <div key={txn.transactionId} className="flex items-center gap-3 px-5 py-3.5">
                    <div className={cn('h-9 w-9 rounded-xl flex items-center justify-center flex-shrink-0', isCredit?'bg-emerald-50':'bg-red-50')}>
                      {isCredit ? <ArrowDownLeft className="h-4 w-4 text-emerald-600"/> : <ArrowUpRight className="h-4 w-4 text-red-500"/>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{isCredit?`From ${txn.fromBankId}`:`To ${txn.toBankId}`}</p>
                      <p className="text-xs text-gray-400">{formatDateTime(txn.createdAt)}</p>
                    </div>
                    <div className="text-right">
                      <p className={cn('text-sm font-semibold', isCredit?'text-emerald-600':'text-gray-900')}>{isCredit?'+':'-'}{formatCurrency(txn.amount)}</p>
                      <Badge variant={variant} className="text-xs">{label}</Badge>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
