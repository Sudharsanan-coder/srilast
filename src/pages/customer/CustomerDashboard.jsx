import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Wallet, CreditCard, Landmark, TrendingUp, ArrowRightLeft, Plus, ChevronRight, ArrowUpRight, ArrowDownLeft, Bell } from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { StatCard } from '@/components/ui/StatCard'
import { Card, CardHeader, CardContent } from '@/components/ui/Card'
import { Badge, getStatusBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { TableSkeleton } from '@/components/ui/Skeleton'
import { getAccountsByCustomer } from '@/services/accountService'
import { getAccountTransactions } from '@/services/transactionService'
import { getCustomerLoans } from '@/services/loanService'
import { useAuth } from '@/context/AuthContext'
import { useNotifications } from '@/context/NotificationContext'
import { BANK_NAME } from '@/config/constants'
import { formatCurrency, formatDateTime, maskAccount } from '@/utils/formatters'
import { cn } from '@/lib/cn'

export default function CustomerDashboard() {
  const { customer } = useAuth()
  const { notifications, unreadCount } = useNotifications()
  const [accounts, setAccounts] = useState([])
  const [transactions, setTransactions] = useState([])
  const [loans, setLoans] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!customer?.uid) return
    Promise.all([getAccountsByCustomer(customer.uid), getCustomerLoans(customer.uid)])
      .then(async ([accts, lns]) => {
        setAccounts(accts); setLoans(lns)
        if (accts.length > 0) {
          const allTxns = await Promise.all(accts.map(a => getAccountTransactions(a.accountId)))
          const flat = allTxns.flat().sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0))
          setTransactions(flat)
        }
      })
      .finally(() => setLoading(false))
  }, [customer?.uid])

  const totalBalance = accounts.reduce((s, a) => s + (a.balance || 0), 0)
  const activeLoans = loans.filter(l => l.status === 'disbursed')
  const totalLoanOutstanding = activeLoans.reduce((s, l) => s + (l.remainingAmount || l.amount || 0), 0)
  const nextEMI = activeLoans[0]?.emiAmount || 0

  // 6-month spending chart
  const now = new Date()
  const chartData = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1)
    const label = d.toLocaleString('en-IN', { month: 'short' })
    const myAccountIds = new Set(accounts.map(a => a.accountId))
    const monthTxns = transactions.filter(t => {
      const td = t.createdAt?.toDate?.()
      return td && td.getMonth() === d.getMonth() && td.getFullYear() === d.getFullYear()
    })
    const spend = monthTxns.filter(t => myAccountIds.has(t.fromAccountId) && t.direction === 'debit').reduce((s, t) => s + t.amount, 0)
    return { label, spend: spend / 100 }
  })

  const greet = ['morning', 'afternoon', 'evening'][Math.floor(new Date().getHours() / 8)]

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Good {greet}, {customer?.fullName?.split(' ')[0]}</h2>
          <p className="text-sm text-gray-500 mt-0.5">{BANK_NAME} · Customer Dashboard</p>
        </div>
        {unreadCount > 0 && (
          <Link to="/customer/notifications" className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-blue-50 border border-blue-100 text-sm font-medium text-blue-600">
            <Bell className="h-4 w-4" />{unreadCount} unread
          </Link>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard loading={loading} title="Total Balance" value={formatCurrency(totalBalance)} icon={<Wallet className="h-5 w-5" />} iconBg="bg-blue-50" iconColor="text-blue-600" />
        <StatCard loading={loading} title="Accounts" value={accounts.length.toString()} icon={<CreditCard className="h-5 w-5" />} iconBg="bg-emerald-50" iconColor="text-emerald-600" />
        <StatCard loading={loading} title="Active Loans" value={activeLoans.length.toString()} subtitle={formatCurrency(totalLoanOutstanding)} icon={<Landmark className="h-5 w-5" />} iconBg="bg-purple-50" iconColor="text-purple-600" />
        <StatCard loading={loading} title="Next EMI" value={nextEMI ? formatCurrency(nextEMI) : '—'} icon={<TrendingUp className="h-5 w-5" />} iconBg="bg-amber-50" iconColor="text-amber-600" />
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-3 gap-3">
        {[{ to: '/customer/transfer', icon: ArrowRightLeft, label: 'Transfer' }, { to: '/customer/loans', icon: Landmark, label: 'Loans' }, { to: '/customer/portfolio', icon: TrendingUp, label: 'Portfolio' }].map(({ to, icon: Icon, label }) => (
          <Link key={to} to={to} className="flex flex-col items-center gap-2 p-4 rounded-2xl border border-gray-100 bg-white hover:shadow-card-md transition-all group text-center">
            <div className="p-2.5 rounded-xl bg-blue-50 group-hover:scale-110 transition-transform"><Icon className="h-4 w-4 text-blue-600" /></div>
            <span className="text-xs font-medium text-gray-700">{label}</span>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Spending Chart */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader><h3 className="font-semibold text-gray-900">Monthly Spending</h3><p className="text-xs text-gray-400 mt-0.5">Last 6 months (₹)</p></CardHeader>
            <CardContent>
              {loading ? <div className="skeleton h-40 rounded-xl" /> : (
                <ResponsiveContainer width="100%" height={160}>
                  <AreaChart data={chartData}>
                    <defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15} /><stop offset="95%" stopColor="#3b82f6" stopOpacity={0} /></linearGradient></defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="label" tick={{ fontSize: 11, fontFamily: 'Poppins' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fontFamily: 'Poppins' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v}`} />
                    <Tooltip formatter={v => [`₹${v.toLocaleString('en-IN')}`, 'Spent']} contentStyle={{ fontFamily: 'Poppins', borderRadius: 12, border: '1px solid #e5e7eb' }} />
                    <Area type="monotone" dataKey="spend" stroke="#3b82f6" strokeWidth={2} fill="url(#sg)" />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Accounts */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">My Accounts</h3>
              <Link to="/customer/accounts" className="text-xs text-blue-600 flex items-center gap-1">View all <ChevronRight className="h-3 w-3" /></Link>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? <div className="p-6"><TableSkeleton rows={3} cols={2} /></div> :
             accounts.length === 0 ? <EmptyState title="No accounts" description="Your accounts will appear here after approval." /> : (
              <div className="divide-y divide-gray-50">
                {accounts.map(a => (
                  <Link key={a.accountId} to="/customer/accounts" className="flex items-center gap-3 px-5 py-3.5 hover:bg-gray-50 transition-colors">
                    <div className="h-8 w-8 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0"><span className="text-xs font-bold text-blue-600">{a.accountType?.charAt(0)?.toUpperCase()}</span></div>
                    <div className="flex-1 min-w-0"><p className="text-sm font-medium text-gray-900">{maskAccount(a.accountNumber)}</p><p className="text-xs text-gray-400 capitalize">{a.accountType}</p></div>
                    <p className="text-sm font-semibold text-gray-900">{formatCurrency(a.balance)}</p>
                  </Link>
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
            <Link to="/customer/transactions" className="text-xs text-blue-600 flex items-center gap-1">View all <ChevronRight className="h-3 w-3" /></Link>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? <div className="p-6"><TableSkeleton rows={4} cols={4} /></div> :
           transactions.length === 0 ? <EmptyState title="No transactions yet" description="Your transaction history will appear here." /> : (
            <div className="divide-y divide-gray-50">
              {transactions.slice(0, 6).map(txn => {
                const isCredit = txn.direction === 'credit'
                return (
                  <div key={txn.transactionId} className="flex items-center gap-3 px-5 py-3.5">
                    <div className={cn('h-9 w-9 rounded-xl flex items-center justify-center flex-shrink-0', isCredit ? 'bg-emerald-50' : 'bg-red-50')}>
                      {isCredit ? <ArrowDownLeft className="h-4 w-4 text-emerald-600" /> : <ArrowUpRight className="h-4 w-4 text-red-500" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{txn.remarks || (isCredit ? `Received from ${txn.fromBankId}` : `Sent to ${txn.toBankId}`)}</p>
                      <p className="text-xs text-gray-400">{formatDateTime(txn.createdAt)}</p>
                    </div>
                    <p className={cn('text-sm font-semibold', isCredit ? 'text-emerald-600' : 'text-gray-900')}>{isCredit ? '+' : '-'}{formatCurrency(txn.amount)}</p>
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
