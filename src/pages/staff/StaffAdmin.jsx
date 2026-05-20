import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ShieldCheck, UserPlus, ToggleLeft, ToggleRight, Wifi, CheckCircle, RefreshCw } from 'lucide-react'
import { toast } from 'sonner'
import { Card, CardHeader, CardContent } from '@/components/ui/Card'
import { Badge, getStatusBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Modal } from '@/components/ui/Modal'
import { StatCard } from '@/components/ui/StatCard'
import { TableSkeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { createStaff, getAllStaff, toggleStaffActive, getSystemStats } from '@/services/staffService'
import { hubService } from '@/services/hubService'
import { auditService } from '@/services/auditService'
import { createStaffSchema } from '@/utils/validators'
import { useAuth } from '@/context/AuthContext'
import { BANK_NAME, BANK_ID, IFSC_CODE } from '@/config/constants'
import { formatDate, formatCurrency } from '@/utils/formatters'
import { Users, CreditCard, History, Wallet } from 'lucide-react'

export default function StaffAdmin() {
  const { staff: currentStaff } = useAuth()
  const [staffList, setStaffList] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showAdd, setShowAdd] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const [syncDone, setSyncDone] = useState(false)
  const [togglingId, setTogglingId] = useState(null)

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(createStaffSchema) })

  const load = async () => {
    setLoading(true)
    const [s, st] = await Promise.all([getAllStaff(), getSystemStats()])
    setStaffList(s.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0)))
    setStats(st)
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  const onCreateStaff = async (data) => {
    try {
      const uid = await createStaff(data)
      await auditService.log({ staffId: currentStaff.uid, action: 'create_staff', targetId: uid, targetType: 'staff' })
      toast.success(`Staff member ${data.name} created`)
      setShowAdd(false); reset(); await load()
    } catch (err) { toast.error(err.message || 'Failed to create staff') }
  }

  const handleToggle = async (uid, current) => {
    setTogglingId(uid)
    try {
      await toggleStaffActive(uid, !current)
      setStaffList(prev => prev.map(s => s.uid === uid ? { ...s, isActive: !current } : s))
      toast.success(`Staff ${current ? 'deactivated' : 'activated'}`)
    } catch { toast.error('Failed') }
    finally { setTogglingId(null) }
  }

  const handleSync = async () => {
    setSyncing(true)
    try {
      await hubService.syncBank()
      await auditService.log({ staffId: currentStaff.uid, action: 'sync_bank_hub', targetId: BANK_ID, targetType: 'bank' })
      setSyncDone(true); toast.success(`${BANK_NAME} synced to hub`)
      setTimeout(() => setSyncDone(false), 5000)
    } catch (err) { toast.error('Sync failed: ' + err.message) }
    finally { setSyncing(false) }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h2 className="text-xl font-semibold text-gray-900">Staff Administration</h2><p className="text-sm text-gray-500 mt-0.5">{BANK_NAME} · System Management</p></div>
        <div className="flex gap-2">
          <Button variant={syncDone ? 'success' : 'outline'} size="sm" loading={syncing} onClick={handleSync}>{syncDone ? <><CheckCircle className="h-4 w-4" />Synced!</> : <><Wifi className="h-4 w-4" />Sync to Hub</>}</Button>
          <Button size="sm" onClick={() => setShowAdd(true)}><UserPlus className="h-4 w-4" />Add Staff</Button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard loading={loading} title="Total Accounts" value={(stats?.totalAccounts || 0).toString()} icon={<CreditCard className="h-5 w-5" />} iconBg="bg-blue-50" iconColor="text-blue-600" />
        <StatCard loading={loading} title="Total Customers" value={(stats?.totalCustomers || 0).toString()} icon={<Users className="h-5 w-5" />} iconBg="bg-emerald-50" iconColor="text-emerald-600" />
        <StatCard loading={loading} title="Total Deposits" value={formatCurrency(stats?.totalDeposits || 0)} icon={<Wallet className="h-5 w-5" />} iconBg="bg-purple-50" iconColor="text-purple-600" />
        <StatCard loading={loading} title="Transactions" value={(stats?.totalTransactions || 0).toString()} icon={<History className="h-5 w-5" />} iconBg="bg-amber-50" iconColor="text-amber-600" />
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div><h3 className="font-semibold text-gray-900">Bank Identity</h3></div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[['Bank Name', BANK_NAME], ['Bank ID', BANK_ID], ['IFSC Code', IFSC_CODE], ['Hub Status', syncDone ? 'Synced' : 'Click Sync']].map(([l, v]) => (
              <div key={l}><p className="text-xs text-gray-400">{l}</p><p className="text-sm font-mono font-semibold text-gray-900 mt-1">{v}</p></div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-gray-900">Staff Members</h3>
            <button onClick={load} className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"><RefreshCw className="h-4 w-4" /></button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? <div className="p-6"><TableSkeleton rows={4} cols={4} /></div> :
           staffList.length === 0 ? <EmptyState icon={<Users className="h-8 w-8" />} title="No staff" action={<Button size="sm" onClick={() => setShowAdd(true)}><UserPlus className="h-4 w-4" />Add Staff</Button>} /> : (
            <div className="divide-y divide-gray-50">
              {staffList.map(s => {
                const isSelf = s.uid === currentStaff.uid
                return (
                  <div key={s.uid} className="grid grid-cols-1 md:grid-cols-5 gap-2 md:gap-4 items-center px-6 py-4">
                    <div className="col-span-2 flex items-center gap-3">
                      <div className="h-9 w-9 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center flex-shrink-0"><span className="text-sm font-semibold text-white">{s.name?.charAt(0)?.toUpperCase()}</span></div>
                      <div><p className="text-sm font-medium text-gray-900">{s.name}{isSelf && <span className="text-xs text-gray-400 ml-1">(you)</span>}</p><p className="text-xs text-gray-400">{s.email}</p></div>
                    </div>
                    <div><Badge variant={getStatusBadge(s.role).variant}>{getStatusBadge(s.role).label}</Badge></div>
                    <div className="text-sm text-gray-500">{formatDate(s.createdAt)}</div>
                    <div className="flex items-center justify-between">
                      <Badge variant={s.isActive ? 'success' : 'neutral'} dot>{s.isActive ? 'Active' : 'Inactive'}</Badge>
                      {!isSelf && (
                        <button onClick={() => handleToggle(s.uid, s.isActive)} disabled={togglingId === s.uid} className="p-1.5 rounded-lg transition-colors text-gray-400 hover:bg-gray-100">
                          {togglingId === s.uid ? <div className="h-5 w-5 border-2 border-current border-t-transparent rounded-full animate-spin" /> : s.isActive ? <ToggleRight className="h-5 w-5 text-emerald-500" /> : <ToggleLeft className="h-5 w-5" />}
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Modal open={showAdd} onClose={() => { setShowAdd(false); reset() }} title="Add Staff Member" size="md">
        <form onSubmit={handleSubmit(onCreateStaff)} className="space-y-4">
          <Input label="Full Name" placeholder="Jane Doe" error={errors.name?.message} {...register('name')} />
          <Input label="Email" type="email" placeholder="jane@sribank.com" error={errors.email?.message} {...register('email')} />
          <Input label="Password" type="password" placeholder="Min 8 chars, 1 uppercase, 1 number" error={errors.password?.message} {...register('password')} />
          <Select label="Role" placeholder="Select role" options={[{ value: 'teller', label: 'Teller — Basic operations' }, { value: 'manager', label: 'Manager — Account & KYC management' }, { value: 'admin', label: 'Admin — Full system access' }]} error={errors.role?.message} {...register('role')} />
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" fullWidth onClick={() => { setShowAdd(false); reset() }}>Cancel</Button>
            <Button type="submit" fullWidth loading={isSubmitting}>Create Staff</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
