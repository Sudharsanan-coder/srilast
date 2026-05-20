import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Landmark, Plus, Calculator } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Card, CardHeader, CardContent } from '@/components/ui/Card'
import { Badge, getStatusBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Modal } from '@/components/ui/Modal'
import { EmptyState } from '@/components/ui/EmptyState'
import { getCustomerLoans, applyForLoan, LOAN_TYPES, calcEMI, getLoanSchedule } from '@/services/loanService'
import { getAccountsByCustomer } from '@/services/accountService'
import { loanSchema } from '@/utils/validators'
import { useAuth } from '@/context/AuthContext'
import { formatCurrency, rupeesToPaise, formatDate } from '@/utils/formatters'
import { cn } from '@/lib/cn'

export default function CustomerLoans() {
  const { customer } = useAuth()
  const [loans, setLoans] = useState([])
  const [accounts, setAccounts] = useState([])
  const [loading, setLoading] = useState(true)
  const [showApply, setShowApply] = useState(false)
  const [showSchedule, setShowSchedule] = useState(null)
  const [schedule, setSchedule] = useState(null)
  const [emiPreview, setEmiPreview] = useState(null)
  const [submitted, setSubmitted] = useState(false)

  const { register, handleSubmit, watch, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(loanSchema),
    defaultValues: { loanType: 'personal', tenureMonths: '12' },
  })

  const watchAmt = watch('amountRupees'), watchTenure = watch('tenureMonths'), watchType = watch('loanType')

  useEffect(() => {
    if (!customer?.uid) return
    Promise.all([getCustomerLoans(customer.uid), getAccountsByCustomer(customer.uid)])
      .then(([l, a]) => { setLoans(l); setAccounts(a.filter(ac => ac.status === 'active')) })
      .finally(() => setLoading(false))
  }, [customer?.uid])

  useEffect(() => {
    const lt = LOAN_TYPES.find(l => l.value === watchType)
    const amt = parseFloat(watchAmt), ten = parseInt(watchTenure)
    if (amt > 0 && ten >= 3 && lt) {
      const emi = calcEMI(rupeesToPaise(amt), lt.interestRate, ten)
      setEmiPreview({ emi, rate: lt.interestRate, total: emi * ten, interest: emi * ten - rupeesToPaise(amt) })
    } else setEmiPreview(null)
  }, [watchAmt, watchTenure, watchType])

  const onApply = async (data) => {
    try {
      await applyForLoan(data, customer.uid)
      setSubmitted(true); toast.success('Loan application submitted!')
      const updated = await getCustomerLoans(customer.uid)
      setLoans(updated); setShowApply(false); reset(); setSubmitted(false)
    } catch (err) { toast.error(err.message || 'Application failed') }
  }

  const viewSchedule = async (loan) => {
    setShowSchedule(loan)
    const s = await getLoanSchedule(loan.loanId)
    setSchedule(s?.schedule || [])
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h2 className="text-xl font-semibold text-gray-900">My Loans</h2><p className="text-sm text-gray-500 mt-0.5">{loans.length} loan{loans.length !== 1 ? 's' : ''}</p></div>
        <Button size="sm" onClick={() => setShowApply(true)}><Plus className="h-4 w-4" />Apply for Loan</Button>
      </div>

      {loading ? <div className="space-y-4">{[1,2].map(i=><div key={i} className="skeleton h-32 rounded-2xl"/>)}</div> :
       loans.length === 0 ? <EmptyState icon={<Landmark className="h-8 w-8" />} title="No loans" description="Apply for a personal, home, or vehicle loan." action={<Button onClick={() => setShowApply(true)}><Plus className="h-4 w-4" />Apply Now</Button>} /> : (
        <div className="space-y-4">
          {loans.map(loan => {
            const lt = LOAN_TYPES.find(l => l.value === loan.loanType)
            const { variant, label } = getStatusBadge(loan.status)
            const progress = loan.status === 'disbursed' && loan.paidEMIs > 0 ? (loan.paidEMIs / loan.tenureMonths) * 100 : 0
            return (
              <Card key={loan.loanId}>
                <CardContent>
                  <div className="flex items-start justify-between flex-wrap gap-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1"><Badge variant={variant} dot>{label}</Badge></div>
                      <h3 className="text-lg font-semibold text-gray-900">{lt?.label || loan.loanType}</h3>
                      <p className="text-xs text-gray-400 mt-0.5">{loan.interestRate}% p.a. · {loan.tenureMonths} months · EMI {formatCurrency(loan.emiAmount)}/mo</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-400">Principal</p>
                      <p className="text-xl font-semibold text-gray-900">{formatCurrency(loan.amount)}</p>
                      {loan.status === 'disbursed' && <p className="text-xs text-gray-400 mt-1">Outstanding: {formatCurrency(loan.remainingAmount || loan.amount)}</p>}
                    </div>
                  </div>
                  {loan.status === 'disbursed' && (
                    <>
                      <div className="mt-3 w-full bg-gray-100 rounded-full h-2">
                        <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${Math.min(100, progress)}%` }} />
                      </div>
                      <div className="flex justify-between text-xs text-gray-400 mt-1"><span>{loan.paidEMIs} EMIs paid</span><span>{loan.tenureMonths - loan.paidEMIs} remaining</span></div>
                      <Button variant="outline" size="sm" className="mt-3" onClick={() => viewSchedule(loan)}><Calculator className="h-3.5 w-3.5" />View Schedule</Button>
                    </>
                  )}
                  {loan.adminNote && <p className="text-xs text-gray-500 mt-3 bg-gray-50 rounded-xl p-2">{loan.adminNote}</p>}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {/* Apply Loan Modal */}
      <Modal open={showApply} onClose={() => { setShowApply(false); reset() }} title="Apply for a Loan" size="lg">
        <form onSubmit={handleSubmit(onApply)} className="space-y-4">
          <Select label="Account" placeholder="Select account for disbursement" options={accounts.map(a => ({ value: a.accountId, label: `${a.accountNumber} — ${formatCurrency(a.balance)}` }))} error={errors.accountId?.message} {...register('accountId')} />
          <Select label="Loan Type" options={LOAN_TYPES.map(lt => ({ value: lt.value, label: `${lt.label} — ${lt.interestRate}% p.a.` }))} error={errors.loanType?.message} {...register('loanType')} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Amount (₹)" type="number" min="10000" step="1000" placeholder="100000" error={errors.amountRupees?.message} {...register('amountRupees')} />
            <Input label="Tenure (Months)" type="number" min="3" max="360" placeholder="12" error={errors.tenureMonths?.message} {...register('tenureMonths')} />
          </div>
          <Input label="Purpose" placeholder="Describe purpose of loan" error={errors.purpose?.message} {...register('purpose')} />
          {emiPreview && (
            <div className="bg-blue-50 rounded-xl p-4 grid grid-cols-3 gap-3">
              <div><p className="text-xs text-blue-600">Monthly EMI</p><p className="text-sm font-bold text-blue-900">{formatCurrency(emiPreview.emi)}</p></div>
              <div><p className="text-xs text-blue-600">Total Interest</p><p className="text-sm font-bold text-blue-900">{formatCurrency(emiPreview.interest)}</p></div>
              <div><p className="text-xs text-blue-600">Total Payable</p><p className="text-sm font-bold text-blue-900">{formatCurrency(emiPreview.total)}</p></div>
            </div>
          )}
          <div className="flex gap-3">
            <Button type="button" variant="outline" fullWidth onClick={() => { setShowApply(false); reset() }}>Cancel</Button>
            <Button type="submit" fullWidth loading={isSubmitting}>Submit Application</Button>
          </div>
        </form>
      </Modal>

      {/* Repayment Schedule Modal */}
      <Modal open={!!showSchedule} onClose={() => { setShowSchedule(null); setSchedule(null) }} title="Repayment Schedule" size="lg">
        {schedule && (
          <div className="max-h-96 overflow-y-auto">
            <div className="grid grid-cols-5 gap-2 text-xs font-semibold text-gray-400 uppercase tracking-wider px-2 py-2 border-b border-gray-100">
              <span>#</span><span>Due Date</span><span>Principal</span><span>Interest</span><span>EMI</span>
            </div>
            {schedule.map(s => (
              <div key={s.installment} className={cn('grid grid-cols-5 gap-2 text-xs px-2 py-2.5 border-b border-gray-50', s.status === 'paid' ? 'text-gray-400' : 'text-gray-700')}>
                <span>{s.installment}</span>
                <span>{new Date(s.dueDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: '2-digit' })}</span>
                <span>{formatCurrency(s.principal)}</span>
                <span>{formatCurrency(s.interest)}</span>
                <span className="font-semibold">{formatCurrency(s.emiAmount)}</span>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  )
}
