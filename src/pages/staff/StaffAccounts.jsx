import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { CreditCard, Search, Snowflake, PlayCircle, Settings, Eye } from 'lucide-react'
import { toast } from 'sonner'
import { Card } from '@/components/ui/Card'
import { Badge, getStatusBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { EmptyState } from '@/components/ui/EmptyState'
import { TableSkeleton } from '@/components/ui/Skeleton'
import { getAllAccounts, updateAccountStatus, setTransferLimit } from '@/services/accountService'
import { getAllCustomers } from '@/services/customerService'
import { auditService } from '@/services/auditService'
import { useAuth } from '@/context/AuthContext'
import { formatCurrency, maskAccount, formatDateTime } from '@/utils/formatters'
import { cn } from '@/lib/cn'

const FILTERS = ['All','Active','Frozen','Savings','Current']

export default function StaffAccounts() {
  const { staff, isManager } = useAuth()
  const [accounts, setAccounts] = useState([])
  const [customers, setCustomers] = useState({})
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [limitModal, setLimitModal] = useState(null)
  const [limitValue, setLimitValue] = useState('')
  const [saving, setSaving] = useState(false)

  const load = async () => {
    setLoading(true)
    const [a, c] = await Promise.all([getAllAccounts(), getAllCustomers()])
    setAccounts(a)
    setCustomers(Object.fromEntries(c.map(cu => [cu.customerId, cu])))
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  const handleToggleFreeze = async (accountId, currentStatus) => {
    const newStatus = currentStatus === 'active' ? 'frozen' : 'active'
    try {
      await updateAccountStatus(accountId, newStatus)
      await auditService.log({ staffId: staff.uid, action: newStatus === 'frozen' ? 'freeze_account' : 'unfreeze_account', targetId: accountId, targetType: 'account' })
      toast.success(`Account ${newStatus}`)
      setAccounts(prev => prev.map(a => a.accountId === accountId ? { ...a, status: newStatus } : a))
    } catch (err) { toast.error(err.message) }
  }

  const handleSetLimit = async () => {
    if (!limitModal || !limitValue) return
    setSaving(true)
    try {
      await setTransferLimit(limitModal.accountId, parseFloat(limitValue))
      await auditService.log({ staffId: staff.uid, action: 'set_transfer_limit', targetId: limitModal.accountId, targetType: 'account' })
      toast.success('Transfer limit updated')
      setLimitModal(null); setLimitValue('')
      await load()
    } catch (err) { toast.error(err.message) }
    finally { setSaving(false) }
  }

  const filtered = accounts.filter(a => {
    const q = search.toLowerCase()
    const cust = customers[a.customerId]
    const matchSearch = !q || a.accountNumber?.includes(q) || cust?.fullName?.toLowerCase().includes(q) || a.ifscCode?.toLowerCase().includes(q)
    const matchFilter = filter === 'All' || a.status?.toLowerCase() === filter.toLowerCase() || a.accountType?.toLowerCase() === filter.toLowerCase()
    return matchSearch && matchFilter
  })

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">Account Management</h2>
        <p className="text-sm text-gray-500 mt-0.5">{accounts.length} total accounts</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input type="text" placeholder="Search by name, account number…" value={search} onChange={e => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <div className="flex gap-2 overflow-x-auto">
          {FILTERS.map(f => <button key={f} onClick={() => setFilter(f)} className={cn('px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors', filter === f ? 'bg-blue-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50')}>{f}</button>)}
        </div>
      </div>

      <Card>
        {loading ? <div className="p-6"><TableSkeleton rows={6} cols={5} /></div> :
         filtered.length === 0 ? <EmptyState icon={<CreditCard className="h-8 w-8" />} title="No accounts found" /> : (
          <>
            <div className="hidden md:grid grid-cols-6 gap-4 px-6 py-3 border-b border-gray-50 text-xs font-semibold text-gray-400 uppercase tracking-wider">
              <span>Account</span><span>Customer</span><span>Type</span><span>Balance</span><span>Limit</span><span>Actions</span>
            </div>
            <div className="divide-y divide-gray-50">
              {filtered.map(a => {
                const cust = customers[a.customerId]
                const { variant, label } = getStatusBadge(a.status)
                return (
                  <div key={a.accountId} className="grid grid-cols-1 md:grid-cols-6 gap-2 md:gap-4 items-center px-6 py-4">
                    <div><p className="text-sm font-mono font-medium text-gray-900">{maskAccount(a.accountNumber)}</p><Badge variant={variant} className="mt-1">{label}</Badge></div>
                    <div><p className="text-sm font-medium text-gray-900">{cust?.fullName || '—'}</p><p className="text-xs text-gray-400">{a.ifscCode}</p></div>
                    <div><Badge variant={a.accountType === 'savings' ? 'info' : 'purple'} className="capitalize">{a.accountType}</Badge></div>
                    <div className="text-sm font-semibold text-gray-900">{formatCurrency(a.balance)}</div>
                    <div className="text-sm text-gray-600">{a.transferLimit ? formatCurrency(a.transferLimit) : 'Not set'}</div>
                    <div className="flex items-center gap-2">
                      {isManager && (
                        <>
                          <button onClick={() => handleToggleFreeze(a.accountId, a.status)} className={cn('p-1.5 rounded-lg transition-colors', a.status === 'active' ? 'text-blue-500 hover:bg-blue-50' : 'text-emerald-500 hover:bg-emerald-50')} title={a.status === 'active' ? 'Freeze' : 'Unfreeze'}>
                            {a.status === 'active' ? <Snowflake className="h-4 w-4" /> : <PlayCircle className="h-4 w-4" />}
                          </button>
                          <button onClick={() => { setLimitModal(a); setLimitValue(a.transferLimit ? (a.transferLimit / 100).toString() : '') }} className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 transition-colors" title="Set Transfer Limit">
                            <Settings className="h-4 w-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}
      </Card>

      <Modal open={!!limitModal} onClose={() => setLimitModal(null)} title="Set Transfer Limit" size="sm">
        {limitModal && (
          <div className="space-y-4">
            <div className="bg-gray-50 rounded-xl p-3">
              <p className="text-xs text-gray-400">Account</p>
              <p className="text-sm font-mono font-semibold text-gray-900">{limitModal.accountNumber}</p>
            </div>
            <Input label="Transfer Limit (₹)" type="number" min="1000" step="1000" value={limitValue} onChange={e => setLimitValue(e.target.value)} placeholder="50000" hint="Maximum amount per transfer" />
            <div className="flex gap-3">
              <Button variant="outline" fullWidth onClick={() => setLimitModal(null)}>Cancel</Button>
              <Button fullWidth loading={saving} onClick={handleSetLimit}>Save Limit</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
