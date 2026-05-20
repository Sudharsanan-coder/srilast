import { useState, useEffect } from 'react'
import { Landmark, CheckCircle, XCircle, Eye, Search } from 'lucide-react'
import { toast } from 'sonner'
import { Card } from '@/components/ui/Card'
import { Badge, getStatusBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { EmptyState } from '@/components/ui/EmptyState'
import { TableSkeleton } from '@/components/ui/Skeleton'
import { getAllLoans, reviewLoan, LOAN_TYPES, generateRepaymentSchedule } from '@/services/loanService'
import { emailService } from '@/services/emailService'
import { getAllCustomers } from '@/services/customerService'
import { auditService } from '@/services/auditService'
import { useAuth } from '@/context/AuthContext'
import { BANK_NAME } from '@/config/constants'
import { formatCurrency, formatDateTime } from '@/utils/formatters'
import { cn } from '@/lib/cn'

const FILTERS = ['all','pending','disbursed','rejected','closed','overdue']

export default function StaffLoans() {
  const { staff } = useAuth()
  const [loans, setLoans] = useState([])
  const [customers, setCustomers] = useState({})
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('pending')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const [note, setNote] = useState('')
  const [customRate, setCustomRate] = useState('')
  const [processing, setProcessing] = useState(false)

  const load = async () => {
    setLoading(true)
    const [l,c] = await Promise.all([getAllLoans(), getAllCustomers()])
    setLoans(l); setCustomers(Object.fromEntries(c.map(cu=>[cu.customerId,cu]))); setLoading(false)
  }
  useEffect(() => { load() }, [])

  const filtered = loans.filter(l => {
    const matchFilter = filter==='all'||l.status===filter
    const q = search.toLowerCase()
    const c = customers[l.customerId]
    return matchFilter && (!q||c?.fullName?.toLowerCase().includes(q)||l.loanType?.includes(q))
  })

  const handleAction = async (action) => {
    setProcessing(true)
    try {
      await reviewLoan(selected.loanId, action, note, staff.uid, customRate||null)
      const cust = customers[selected.customerId]
      if (cust) await emailService.loanStatus(`loan_${action}`, { customerName:cust.fullName, customerEmail:cust.email, bankName:BANK_NAME, reason:note })
      await auditService.log({ staffId:staff.uid, action:`loan_${action}`, targetId:selected.loanId, targetType:'loan' })
      toast.success(`Loan ${action}. ${action==='approved'?'Amount disbursed to account.':''} Email sent.`)
      setSelected(null); setNote(''); setCustomRate(''); await load()
    } catch(err) { toast.error(err.message||'Action failed') }
    finally { setProcessing(false) }
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">Loan Management</h2>
        <p className="text-sm text-gray-500 mt-0.5">Review and manage customer loan applications</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400"/>
          <input type="text" placeholder="Search…" value={search} onChange={e=>setSearch(e.target.value)} className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
        </div>
        <div className="flex gap-2 overflow-x-auto">
          {FILTERS.map(f=><button key={f} onClick={()=>setFilter(f)} className={cn('px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap capitalize transition-colors',filter===f?'bg-blue-600 text-white':'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50')}>{f}</button>)}
        </div>
      </div>

      <Card>
        {loading ? <div className="p-6"><TableSkeleton rows={5} cols={6}/></div> :
         filtered.length === 0 ? <EmptyState icon={<Landmark className="h-8 w-8"/>} title="No loans found" description="No loan applications match this filter."/> : (
          <>
            <div className="hidden md:grid grid-cols-6 gap-4 px-6 py-3 border-b border-gray-50 text-xs font-semibold text-gray-400 uppercase tracking-wider">
              <span className="col-span-2">Customer</span><span>Type</span><span>Amount</span><span>EMI/mo</span><span>Status</span>
            </div>
            <div className="divide-y divide-gray-50">
              {filtered.map(loan => {
                const c = customers[loan.customerId]
                const lt = LOAN_TYPES.find(l=>l.value===loan.loanType)
                const { variant, label } = getStatusBadge(loan.status)
                return (
                  <div key={loan.loanId} className="grid grid-cols-1 md:grid-cols-6 gap-2 md:gap-4 items-center px-6 py-4">
                    <div className="col-span-2"><p className="text-sm font-medium text-gray-900">{c?.fullName||'—'}</p><p className="text-xs text-gray-400">{c?.email||'—'}</p></div>
                    <div className="text-sm text-gray-700">{lt?.label||loan.loanType}</div>
                    <div className="text-sm font-semibold text-gray-900">{formatCurrency(loan.amount)}</div>
                    <div className="text-sm text-gray-700">{formatCurrency(loan.emiAmount)}</div>
                    <div className="flex items-center justify-between">
                      <Badge variant={variant} dot>{label}</Badge>
                      <Button size="icon-sm" variant="ghost" onClick={()=>{setSelected(loan);setNote('');setCustomRate('')}}><Eye className="h-4 w-4"/></Button>
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}
      </Card>

      <Modal open={!!selected} onClose={()=>setSelected(null)} title="Loan Review" size="xl">
        {selected && (() => {
          const c = customers[selected.customerId]
          const lt = LOAN_TYPES.find(l=>l.value===selected.loanType)
          return (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                {[['Customer',c?.fullName||'—'],['Loan Type',lt?.label||selected.loanType],['Amount',formatCurrency(selected.amount)],['Tenure',`${selected.tenureMonths} months`],['Interest Rate',`${selected.interestRate}% p.a.`],['Monthly EMI',formatCurrency(selected.emiAmount)],['Purpose',selected.purpose||'—'],['Applied',formatDateTime(selected.createdAt)]].map(([l,v])=>(
                  <div key={l} className="bg-gray-50 rounded-xl p-3"><p className="text-xs text-gray-400">{l}</p><p className="text-sm font-medium text-gray-900 mt-0.5">{v}</p></div>
                ))}
              </div>
              {selected.status==='pending' && (
                <>
                  <Input label="Override Interest Rate % (optional)" type="number" step="0.5" min="1" max="30" value={customRate} onChange={e=>setCustomRate(e.target.value)} placeholder={`Default: ${selected.interestRate}%`}/>
                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-gray-700">Note</label>
                    <textarea rows={2} value={note} onChange={e=>setNote(e.target.value)} className="block w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Reason for rejection…"/>
                  </div>
                  <div className="flex gap-3">
                    <Button variant="success" fullWidth loading={processing} onClick={()=>handleAction('approved')}><CheckCircle className="h-4 w-4"/>Approve & Disburse</Button>
                    <Button variant="danger" fullWidth loading={processing} onClick={()=>handleAction('rejected')}><XCircle className="h-4 w-4"/>Reject</Button>
                  </div>
                  <p className="text-xs text-gray-400 text-center">Approval will immediately credit {formatCurrency(selected.amount)} to customer's account.</p>
                </>
              )}
            </div>
          )
        })()}
      </Modal>
    </div>
  )
}
