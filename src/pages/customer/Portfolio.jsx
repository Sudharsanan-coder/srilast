import { useState, useEffect } from 'react'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, AreaChart, Area } from 'recharts'
import { Wallet, TrendingUp, TrendingDown, Landmark, CreditCard } from 'lucide-react'
import { Card, CardHeader, CardContent } from '@/components/ui/Card'
import { StatCard } from '@/components/ui/StatCard'
import { Badge, getStatusBadge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { getPortfolioData } from '@/services/portfolioService'
import { useAuth } from '@/context/AuthContext'
import { formatCurrency, maskAccount } from '@/utils/formatters'
import { cn } from '@/lib/cn'

const COLORS = ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444']

export default function Portfolio() {
  const { customer } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (customer?.uid) getPortfolioData(customer.uid).then(setData).finally(() => setLoading(false))
  }, [customer?.uid])

  if (loading) return (
    <div className="space-y-6 animate-fade-in">
      <div><h2 className="text-xl font-semibold text-gray-900">Portfolio</h2></div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{[1,2,3,4].map(i => <div key={i} className="skeleton h-32 rounded-2xl" />)}</div>
    </div>
  )

  if (!data) return null
  const { accts, loanDocs, totalBalance, totalLoans, netWorth, monthly, categories } = data

  const pieData = accts.map((a, i) => ({ name: maskAccount(a.accountNumber), value: a.balance })).filter(d => d.value > 0)
  const activeLoans = loanDocs.filter(l => l.status === 'disbursed')

  return (
    <div className="space-y-6 animate-fade-in">
      <div><h2 className="text-xl font-semibold text-gray-900">Portfolio</h2><p className="text-sm text-gray-500 mt-0.5">Your complete financial overview</p></div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Assets" value={formatCurrency(totalBalance)} icon={<Wallet className="h-5 w-5" />} iconBg="bg-blue-50" iconColor="text-blue-600" />
        <StatCard title="Total Liabilities" value={formatCurrency(totalLoans)} icon={<Landmark className="h-5 w-5" />} iconBg="bg-red-50" iconColor="text-red-500" />
        <StatCard title="Net Worth" value={formatCurrency(netWorth)} icon={netWorth >= 0 ? <TrendingUp className="h-5 w-5" /> : <TrendingDown className="h-5 w-5" />} iconBg={netWorth >= 0 ? 'bg-emerald-50' : 'bg-red-50'} iconColor={netWorth >= 0 ? 'text-emerald-600' : 'text-red-500'} />
        <StatCard title="Active Loans" value={activeLoans.length.toString()} icon={<CreditCard className="h-5 w-5" />} iconBg="bg-purple-50" iconColor="text-purple-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Balance Distribution */}
        <Card>
          <CardHeader><h3 className="font-semibold text-gray-900">Balance Distribution</h3></CardHeader>
          <CardContent>
            {pieData.length === 0 ? <EmptyState title="No account data" /> : (
              <>
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                      {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={v => [formatCurrency(v), 'Balance']} contentStyle={{ fontFamily: 'Poppins', borderRadius: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-2 mt-2">
                  {pieData.map((d, i) => (
                    <div key={i} className="flex items-center justify-between">
                      <div className="flex items-center gap-2"><div className="h-2.5 w-2.5 rounded-full" style={{ background: COLORS[i % COLORS.length] }} /><span className="text-xs text-gray-600">{d.name}</span></div>
                      <span className="text-xs font-semibold text-gray-900">{formatCurrency(d.value)}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Income vs Expense */}
        <Card>
          <CardHeader><h3 className="font-semibold text-gray-900">Cash Flow</h3><p className="text-xs text-gray-400 mt-0.5">Last 6 months</p></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={monthly}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fontFamily: 'Poppins' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fontFamily: 'Poppins' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
                <Tooltip formatter={v => [formatCurrency(v), '']} contentStyle={{ fontFamily: 'Poppins', borderRadius: 12, border: '1px solid #e5e7eb' }} />
                <Bar dataKey="income" fill="#10b981" radius={[4,4,0,0]} name="Income" />
                <Bar dataKey="expense" fill="#3b82f6" radius={[4,4,0,0]} name="Expense" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Loans Summary */}
      {loanDocs.length > 0 && (
        <Card>
          <CardHeader><h3 className="font-semibold text-gray-900">Loan Portfolio</h3></CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-gray-50">
              {loanDocs.map(loan => {
                const { variant, label } = getStatusBadge(loan.status)
                const progress = loan.amount > 0 ? ((loan.amount - (loan.remainingAmount || loan.amount)) / loan.amount) * 100 : 0
                return (
                  <div key={loan.loanId} className="px-6 py-4">
                    <div className="flex items-center justify-between mb-2">
                      <div><p className="text-sm font-medium text-gray-900 capitalize">{loan.loanType} Loan</p><p className="text-xs text-gray-400">{loan.interestRate}% p.a. · EMI {formatCurrency(loan.emiAmount)}/mo</p></div>
                      <div className="text-right"><p className="text-sm font-semibold text-gray-900">{formatCurrency(loan.remainingAmount || loan.amount)}</p><Badge variant={variant}>{label}</Badge></div>
                    </div>
                    {loan.status === 'disbursed' && (
                      <div className="w-full bg-gray-100 rounded-full h-1.5 mt-2">
                        <div className="bg-blue-500 h-1.5 rounded-full transition-all" style={{ width: `${Math.min(100, progress)}%` }} />
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
