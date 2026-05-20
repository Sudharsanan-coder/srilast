import { useState, useEffect } from 'react'
import { History, ArrowUpRight, ArrowDownLeft, Search } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Badge, getStatusBadge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { TableSkeleton } from '@/components/ui/Skeleton'
import { getAccountsByCustomer } from '@/services/accountService'
import { getAccountTransactions } from '@/services/transactionService'
import { useAuth } from '@/context/AuthContext'
import { formatCurrency, formatDateTime } from '@/utils/formatters'
import { cn } from '@/lib/cn'

const FILTERS = ['All', 'Credit', 'Debit', 'Pending', 'Failed']

export default function CustomerTransactions() {
  const { customer } = useAuth()
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')

  useEffect(() => {
    if (!customer?.uid) return
    getAccountsByCustomer(customer.uid).then(async accounts => {
      const all = await Promise.all(accounts.map(a => getAccountTransactions(a.accountId)))
      const flat = all.flat().sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0))
      const unique = Array.from(new Map(flat.map(t => [t.transactionId, t])).values())
      setTransactions(unique)
    }).finally(() => setLoading(false))
  }, [customer?.uid])

  const filtered = transactions.filter(t => {
    const q = search.toLowerCase()
    const matchSearch = !q || t.remarks?.toLowerCase().includes(q) || t.fromBankId?.toLowerCase().includes(q) || t.toBankId?.toLowerCase().includes(q)
    const matchFilter = filter === 'All' || (filter === 'Credit' && t.direction === 'credit') || (filter === 'Debit' && t.direction === 'debit') || (filter === 'Pending' && t.status === 'pending') || (filter === 'Failed' && t.status === 'failed')
    return matchSearch && matchFilter
  })

  return (
    <div className="space-y-5 animate-fade-in">
      <div><h2 className="text-xl font-semibold text-gray-900">Transaction History</h2><p className="text-sm text-gray-500 mt-0.5">{transactions.length} total transactions</p></div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input type="text" placeholder="Search transactions…" value={search} onChange={e => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <div className="flex gap-2 overflow-x-auto">
          {FILTERS.map(f => <button key={f} onClick={() => setFilter(f)} className={cn('px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors', filter === f ? 'bg-blue-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50')}>{f}</button>)}
        </div>
      </div>

      <Card>
        {loading ? <div className="p-6"><TableSkeleton rows={6} cols={4} /></div> :
         filtered.length === 0 ? <EmptyState icon={<History className="h-8 w-8" />} title="No transactions found" /> : (
          <div className="divide-y divide-gray-50">
            {filtered.map(txn => {
              const isCredit = txn.direction === 'credit'
              const { variant, label } = getStatusBadge(txn.status)
              return (
                <div key={txn.transactionId} className="flex items-center gap-3 px-5 py-4">
                  <div className={cn('h-10 w-10 rounded-xl flex items-center justify-center flex-shrink-0', isCredit ? 'bg-emerald-50' : 'bg-red-50')}>
                    {isCredit ? <ArrowDownLeft className="h-4 w-4 text-emerald-600" /> : <ArrowUpRight className="h-4 w-4 text-red-500" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{txn.remarks || (isCredit ? `Received from ${txn.fromBankId}` : `Sent to ${txn.toBankId}`)}</p>
                    <p className="text-xs text-gray-400">{formatDateTime(txn.createdAt)} · {txn.mode?.toUpperCase()}</p>
                  </div>
                  <div className="text-right">
                    <p className={cn('text-sm font-semibold', isCredit ? 'text-emerald-600' : 'text-gray-900')}>{isCredit ? '+' : '-'}{formatCurrency(txn.amount)}</p>
                    <Badge variant={variant} className="text-xs">{label}</Badge>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </Card>
    </div>
  )
}
