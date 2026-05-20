import { useState, useEffect } from 'react'
import { History, Search, ArrowUpRight, ArrowDownLeft } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Badge, getStatusBadge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { TableSkeleton } from '@/components/ui/Skeleton'
import { getAllTransactions } from '@/services/transactionService'
import { formatCurrency, formatDateTime } from '@/utils/formatters'
import { cn } from '@/lib/cn'

const FILTERS = ['All','Credit','Debit','Pending','Failed','Interbank']

export default function StaffTransactions() {
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')

  useEffect(() => { getAllTransactions().then(setTransactions).finally(() => setLoading(false)) }, [])

  const filtered = transactions.filter(t => {
    const q = search.toLowerCase()
    const matchSearch = !q || t.transactionId?.toLowerCase().includes(q) || t.fromBankId?.toLowerCase().includes(q) || t.toBankId?.toLowerCase().includes(q) || t.transferId?.toLowerCase().includes(q)
    const matchFilter = filter === 'All' || (filter === 'Credit' && t.direction === 'credit') || (filter === 'Debit' && t.direction === 'debit') || (filter === 'Pending' && t.status === 'pending') || (filter === 'Failed' && t.status === 'failed') || (filter === 'Interbank' && t.mode !== 'internal')
    return matchSearch && matchFilter
  })

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">Transaction Monitoring</h2>
        <p className="text-sm text-gray-500 mt-0.5">{transactions.length} total records</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input type="text" placeholder="Search by ID, bank, transfer ID…" value={search} onChange={e => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <div className="flex gap-2 overflow-x-auto">
          {FILTERS.map(f => <button key={f} onClick={() => setFilter(f)} className={cn('px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors', filter === f ? 'bg-blue-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50')}>{f}</button>)}
        </div>
      </div>

      <Card>
        {loading ? <div className="p-6"><TableSkeleton rows={8} cols={5} /></div> :
         filtered.length === 0 ? <EmptyState icon={<History className="h-8 w-8" />} title="No transactions found" /> : (
          <>
            <div className="hidden md:grid grid-cols-6 gap-4 px-6 py-3 border-b border-gray-50 text-xs font-semibold text-gray-400 uppercase tracking-wider">
              <span className="col-span-2">Transaction</span><span>Direction</span><span>Mode</span><span>Amount</span><span>Status</span>
            </div>
            <div className="divide-y divide-gray-50">
              {filtered.map(txn => {
                const isCredit = txn.direction === 'credit'
                const { variant, label } = getStatusBadge(txn.status)
                const modeB = getStatusBadge(txn.mode)
                return (
                  <div key={txn.transactionId} className="grid grid-cols-1 md:grid-cols-6 gap-2 md:gap-4 items-center px-6 py-4">
                    <div className="col-span-2 flex items-center gap-3">
                      <div className={cn('h-8 w-8 rounded-lg flex items-center justify-center flex-shrink-0', isCredit ? 'bg-emerald-50' : 'bg-red-50')}>
                        {isCredit ? <ArrowDownLeft className="h-4 w-4 text-emerald-600" /> : <ArrowUpRight className="h-4 w-4 text-red-500" />}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-mono text-gray-500 truncate">{(txn.transferId || txn.transactionId)?.slice(0, 18)}</p>
                        <p className="text-xs text-gray-400">{formatDateTime(txn.createdAt)}</p>
                      </div>
                    </div>
                    <div><Badge variant={isCredit ? 'success' : 'danger'} dot>{isCredit ? 'Credit' : 'Debit'}</Badge></div>
                    <div><Badge variant={modeB.variant}>{modeB.label}</Badge></div>
                    <div className={cn('text-sm font-semibold', isCredit ? 'text-emerald-600' : 'text-gray-900')}>{isCredit ? '+' : '-'}{formatCurrency(txn.amount)}</div>
                    <div><Badge variant={variant} dot>{label}</Badge></div>
                  </div>
                )
              })}
            </div>
          </>
        )}
      </Card>
    </div>
  )
}
