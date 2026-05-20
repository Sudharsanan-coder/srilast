import { useState, useEffect } from 'react'
import { FileText, Search } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { TableSkeleton } from '@/components/ui/Skeleton'
import { auditService } from '@/services/auditService'
import { getAllStaff } from '@/services/staffService'
import { formatDateTime } from '@/utils/formatters'
import { cn } from '@/lib/cn'

const ACTION_COLORS = { create_account:'success', internal_transfer:'info', interbank_transfer_initiated:'purple', freeze_account:'warning', unfreeze_account:'success', create_staff:'info', sync_bank_hub:'neutral', application_approved:'success', application_rejected:'danger', application_hold:'warning', loan_approved:'success', loan_rejected:'danger', kyc_approved:'success', kyc_rejected:'danger', set_transfer_limit:'info' }

export default function AuditLogs() {
  const [logs, setLogs] = useState([])
  const [staff, setStaff] = useState({})
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    Promise.all([auditService.getLogs(), getAllStaff()])
      .then(([l, s]) => { setLogs(l); setStaff(Object.fromEntries(s.map(st => [st.uid, st]))) })
      .finally(() => setLoading(false))
  }, [])

  const filtered = logs.filter(l => {
    const q = search.toLowerCase()
    return !q || l.action?.toLowerCase().includes(q) || l.targetId?.toLowerCase().includes(q) || staff[l.staffId]?.name?.toLowerCase().includes(q)
  })

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">Audit Logs</h2>
        <p className="text-sm text-gray-500 mt-0.5">Append-only record of all staff actions</p>
      </div>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <input type="text" placeholder="Search by action, staff, target…" value={search} onChange={e => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
      </div>
      <Card>
        {loading ? <div className="p-6"><TableSkeleton rows={8} cols={4} /></div> :
         filtered.length === 0 ? <EmptyState icon={<FileText className="h-8 w-8" />} title="No audit logs" description="Actions will be recorded here automatically." /> : (
          <>
            <div className="hidden md:grid grid-cols-4 gap-4 px-6 py-3 border-b border-gray-50 text-xs font-semibold text-gray-400 uppercase tracking-wider">
              <span>Action</span><span>Staff</span><span>Target</span><span>Time</span>
            </div>
            <div className="divide-y divide-gray-50">
              {filtered.map(log => {
                const variant = ACTION_COLORS[log.action] || 'neutral'
                const staffMember = staff[log.staffId]
                return (
                  <div key={log.logId} className="grid grid-cols-1 md:grid-cols-4 gap-2 md:gap-4 items-center px-6 py-3.5">
                    <div><Badge variant={variant}>{log.action?.replace(/_/g, ' ')}</Badge></div>
                    <div>{staffMember ? (<div><p className="text-sm font-medium text-gray-900">{staffMember.name}</p><p className="text-xs text-gray-400 capitalize">{staffMember.role}</p></div>) : (<p className="text-xs font-mono text-gray-400">{log.staffId?.slice(0, 12)}…</p>)}</div>
                    <div><p className="text-xs font-mono text-gray-600 truncate">{log.targetId?.slice(0, 20)}</p><p className="text-xs text-gray-400 capitalize">{log.targetType}</p></div>
                    <div className="text-xs text-gray-500">{formatDateTime(log.createdAt)}</div>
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
