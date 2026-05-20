import { useState, useEffect } from 'react'
import { Shield, Eye, CheckCircle, XCircle, Search, ExternalLink } from 'lucide-react'
import { toast } from 'sonner'
import { Card } from '@/components/ui/Card'
import { Badge, getStatusBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { EmptyState } from '@/components/ui/EmptyState'
import { TableSkeleton } from '@/components/ui/Skeleton'
import { getKYCRequests, reviewKYC } from '@/services/kycService'
import { emailService } from '@/services/emailService'
import { auditService } from '@/services/auditService'
import { getAllCustomers } from '@/services/customerService'
import { useAuth } from '@/context/AuthContext'
import { BANK_NAME } from '@/config/constants'
import { formatDateTime } from '@/utils/formatters'
import { cn } from '@/lib/cn'

export default function KYCReview() {
  const { staff } = useAuth()
  const [kycList, setKycList] = useState([])
  const [customers, setCustomers] = useState({})
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('pending')
  const [selected, setSelected] = useState(null)
  const [note, setNote] = useState('')
  const [processing, setProcessing] = useState(false)

  const load = async () => {
    setLoading(true)
    const [k, c] = await Promise.all([getKYCRequests(filter), getAllCustomers()])
    setKycList(k)
    setCustomers(Object.fromEntries(c.map(cu => [cu.customerId, cu])))
    setLoading(false)
  }
  useEffect(() => { load() }, [filter])

  const handleAction = async (action) => {
    setProcessing(true)
    try {
      await reviewKYC(selected.kycId, action, note, staff.uid)
      const cust = customers[selected.customerId]
      if (cust) await emailService.kycStatus(action, { customerName:cust.fullName, customerEmail:cust.email, bankName:BANK_NAME, reason:note })
      await auditService.log({ staffId:staff.uid, action:`kyc_${action}`, targetId:selected.kycId, targetType:'kyc' })
      toast.success(`KYC ${action}. Email sent.`)
      setSelected(null); setNote(''); await load()
    } catch(err) { toast.error(err.message||'Action failed') }
    finally { setProcessing(false) }
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">KYC Review</h2>
        <p className="text-sm text-gray-500 mt-0.5">Verify customer KYC documents</p>
      </div>

      <div className="flex gap-2">
        {['pending','under_review','approved','rejected'].map(f => (
          <button key={f} onClick={()=>setFilter(f)} className={cn('px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap capitalize transition-colors', filter===f?'bg-blue-600 text-white':'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50')}>
            {f.replace('_',' ')}
          </button>
        ))}
      </div>

      <Card>
        {loading ? <div className="p-6"><TableSkeleton rows={5} cols={4}/></div> :
         kycList.length === 0 ? <EmptyState icon={<Shield className="h-8 w-8"/>} title="No KYC requests" description="No KYC submissions match this filter."/> : (
          <div className="divide-y divide-gray-50">
            {kycList.map(kyc => {
              const cust = customers[kyc.customerId]
              const { variant, label } = getStatusBadge(kyc.status)
              return (
                <div key={kyc.kycId} className="flex items-center gap-4 px-6 py-4">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">{cust?.fullName||'—'}</p>
                    <p className="text-xs text-gray-400">{cust?.email||'—'} · {kyc.documents?.length||0} documents · {formatDateTime(kyc.submittedAt)}</p>
                  </div>
                  <Badge variant={variant} dot>{label}</Badge>
                  <Button size="icon-sm" variant="ghost" onClick={()=>{setSelected(kyc);setNote('')}}><Eye className="h-4 w-4"/></Button>
                </div>
              )
            })}
          </div>
        )}
      </Card>

      <Modal open={!!selected} onClose={()=>setSelected(null)} title="KYC Review" size="lg">
        {selected && (
          <div className="space-y-4">
            <div className="bg-gray-50 rounded-xl p-4">
              <p className="text-sm font-semibold text-gray-900">{customers[selected.customerId]?.fullName||'—'}</p>
              <p className="text-xs text-gray-500">{customers[selected.customerId]?.email||'—'}</p>
            </div>
            {selected.documents?.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Submitted Documents</p>
                {selected.documents.map((d,i) => (
                  <a key={i} href={d.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 p-3 rounded-xl border border-gray-100 hover:bg-gray-50 text-sm text-blue-600">
                    <ExternalLink className="h-4 w-4"/>{d.name} <span className="text-xs text-gray-400 ml-auto capitalize">{d.docType}</span>
                  </a>
                ))}
              </div>
            )}
            {selected.status === 'pending' && (
              <>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-gray-700">Review Note</label>
                  <textarea rows={2} value={note} onChange={e=>setNote(e.target.value)} className="block w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Optional note…"/>
                </div>
                <div className="flex gap-3">
                  <Button variant="success" fullWidth loading={processing} onClick={()=>handleAction('approved')}><CheckCircle className="h-4 w-4"/>Approve KYC</Button>
                  <Button variant="danger"  fullWidth loading={processing} onClick={()=>handleAction('rejected')}><XCircle  className="h-4 w-4"/>Reject KYC</Button>
                </div>
              </>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}
