import { useState, useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Send, CheckCircle, Clock, AlertCircle, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Card, CardHeader, CardContent } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { getAccountsByCustomer, getAccountByNumber } from '@/services/accountService'
import { executeInternalTransfer, debitForInterbankTransfer, updateOutgoingTxnStatus } from '@/services/transactionService'
import { hubService } from '@/services/hubService'
import { sendMoneySchema } from '@/utils/validators'
import { useAuth } from '@/context/AuthContext'
import { BANK_ID, TX_STATUS } from '@/config/constants'
import { formatCurrency, rupeesToPaise } from '@/utils/formatters'
import { cn } from '@/lib/cn'

const STEPS = ['Balance deducted', 'Sent to hub', 'Destination processing', 'Settlement complete']

export default function CustomerTransfer() {
  const { customer } = useAuth()
  const [accounts, setAccounts] = useState([])
  const [banks, setBanks] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [transferState, setTransferState] = useState(null)
  const [currentStep, setCurrentStep] = useState(0)
  const [transferError, setTransferError] = useState('')
  const [selectedAcct, setSelectedAcct] = useState(null)
  const unsubRef = useRef(null)

  const { register, handleSubmit, watch, setValue, reset, formState: { errors } } = useForm({
    resolver: zodResolver(sendMoneySchema),
    defaultValues: { destinationBankId: BANK_ID, mode: 'imps' },
  })

  const watchFrom = watch('fromAccountId')
  const watchDest = watch('destinationBankId')
  const watchAmt = watch('amount')
  const isInternal = watchDest === BANK_ID

  useEffect(() => {
    if (customer?.uid) {
      getAccountsByCustomer(customer.uid).then(a => setAccounts(a.filter(ac => ac.status === 'active')))
      hubService.getBanks().then(setBanks).finally(() => setLoading(false))
    }
  }, [customer?.uid])

  useEffect(() => { setSelectedAcct(accounts.find(a => a.accountId === watchFrom) || null) }, [watchFrom, accounts])
  useEffect(() => { setValue('mode', isInternal ? 'internal' : 'imps') }, [isInternal, setValue])
  useEffect(() => () => unsubRef.current?.(), [])

  const onSubmit = async (data) => {
    const amountPaise = rupeesToPaise(data.amount)
    if (!selectedAcct || selectedAcct.balance < amountPaise) { toast.error('Insufficient balance'); return }
    if (selectedAcct.transferLimit && amountPaise > selectedAcct.transferLimit) { toast.error(`Exceeds transfer limit of ${formatCurrency(selectedAcct.transferLimit)}`); return }
    setSubmitting(true); setTransferError('')

    try {
      if (isInternal) {
        const dest = await getAccountByNumber(data.toAccountNumber)
        if (!dest) throw new Error('Account not found in this bank')
        await executeInternalTransfer({ fromAccountId: data.fromAccountId, toAccountId: dest.accountId, amount: amountPaise, mode: 'internal', customerId: customer.uid, remarks: data.remarks })
        toast.success('Transfer completed!'); reset(); setSelectedAcct(null)
      } else {
        setTransferState('progress'); setCurrentStep(0)
        const transferId = await debitForInterbankTransfer({ fromAccountId: data.fromAccountId, toAccountId: data.toAccountNumber, toBankId: data.destinationBankId, amount: amountPaise, mode: data.mode, customerId: customer.uid, remarks: data.remarks })
        setCurrentStep(1)
        await hubService.writeTransfer({ transferId, fromBankId: BANK_ID, toBankId: data.destinationBankId, fromAccountId: data.fromAccountId, toAccountId: data.toAccountNumber, amount: amountPaise, mode: data.mode })
        setCurrentStep(2)
        unsubRef.current = hubService.listenTransferStatus(transferId, async t => {
          if (t.status === TX_STATUS.COMPLETED) {
            unsubRef.current?.(); await updateOutgoingTxnStatus(transferId, TX_STATUS.COMPLETED)
            setCurrentStep(3); setTransferState('done')
          } else if (t.status === TX_STATUS.FAILED) {
            unsubRef.current?.(); await updateOutgoingTxnStatus(transferId, TX_STATUS.FAILED, t.failureReason)
            setTransferError(t.failureReason || 'Transfer failed'); setTransferState('error')
          }
        })
      }
    } catch (err) { setTransferError(err.message); setTransferState('error'); toast.error(err.message) }
    finally { setSubmitting(false) }
  }

  const bankOptions = [{ value: BANK_ID, label: `This Bank (${BANK_ID})` }, ...banks.filter(b => b.bankId !== BANK_ID).map(b => ({ value: b.bankId, label: `${b.bankName} (${b.bankId})` }))]
  const modeOptions = isInternal ? [{ value: 'internal', label: 'Internal (Instant)' }] : [{ value: 'imps', label: 'IMPS (Immediate)' }, { value: 'neft', label: 'NEFT (Batch)' }]

  return (
    <div className="max-w-2xl mx-auto space-y-5 animate-fade-in">
      <div><h2 className="text-xl font-semibold text-gray-900">Transfer Money</h2><p className="text-sm text-gray-500 mt-0.5">Send money securely to any account</p></div>

      {transferState && (
        <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-0">
          <CardContent>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">Transfer Progress</h3>
              {transferState === 'done' && <Badge variant="success" dot>Completed</Badge>}
              {transferState === 'error' && <Badge variant="danger">Failed</Badge>}
              {transferState === 'progress' && <Badge variant="warning" dot>Processing</Badge>}
            </div>
            <div className="space-y-3">
              {STEPS.map((step, i) => {
                const isDone = i < currentStep || transferState === 'done'
                const isActive = i === currentStep && transferState === 'progress'
                const isFailed = transferState === 'error' && i === currentStep
                return (
                  <div key={step} className="flex items-center gap-3">
                    <div className={cn('h-7 w-7 rounded-full flex items-center justify-center flex-shrink-0', isDone ? 'bg-emerald-500' : isActive ? 'bg-blue-500' : isFailed ? 'bg-red-500' : 'bg-gray-200')}>
                      {isDone ? <CheckCircle className="h-4 w-4 text-white" /> : isActive ? <Loader2 className="h-4 w-4 text-white animate-spin" /> : isFailed ? <AlertCircle className="h-4 w-4 text-white" /> : <Clock className="h-3.5 w-3.5 text-gray-400" />}
                    </div>
                    <span className={cn('text-sm', isDone ? 'text-emerald-700 font-medium' : isActive ? 'text-blue-700 font-medium' : isFailed ? 'text-red-600 font-medium' : 'text-gray-400')}>{step}</span>
                  </div>
                )
              })}
            </div>
            {transferError && <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-100"><p className="text-sm text-red-600">{transferError}</p></div>}
            {(transferState === 'done' || transferState === 'error') && <Button variant="outline" fullWidth className="mt-4" onClick={() => { setTransferState(null); setCurrentStep(0); setTransferError(''); reset(); setSelectedAcct(null) }}>New Transfer</Button>}
          </CardContent>
        </Card>
      )}

      {!transferState && (
        <form onSubmit={handleSubmit(onSubmit)}>
          <Card>
            <CardHeader><div className="flex items-center gap-3"><div className="p-2 rounded-xl bg-blue-50"><Send className="h-5 w-5 text-blue-600" /></div><div><h3 className="font-semibold text-gray-900">Transfer Details</h3><p className="text-xs text-gray-500">{isInternal ? 'Internal — instant' : 'Interbank via hub'}</p></div></div></CardHeader>
            <CardContent className="space-y-4">
              <Select label="From Account" placeholder="Select account" options={accounts.map(a => ({ value: a.accountId, label: `${a.accountNumber} — ${formatCurrency(a.balance)}` }))} error={errors.fromAccountId?.message} {...register('fromAccountId')} />
              {selectedAcct && <div className="p-3 rounded-xl bg-blue-50 border border-blue-100"><span className="text-sm text-blue-600 font-medium">Balance: </span><span className="text-sm font-semibold text-blue-900">{formatCurrency(selectedAcct.balance)}</span>{selectedAcct.transferLimit && <span className="text-xs text-blue-500 ml-2">· Limit: {formatCurrency(selectedAcct.transferLimit)}</span>}</div>}
              <Select label="Destination Bank" options={bankOptions} error={errors.destinationBankId?.message} {...register('destinationBankId')} />
              <Input label="Recipient Account Number" placeholder="Enter account number" error={errors.toAccountNumber?.message} {...register('toAccountNumber')} />
              <div className="grid grid-cols-2 gap-4">
                <Input label="Amount (₹)" type="number" min="1" step="0.01" placeholder="0.00" error={errors.amount?.message} {...register('amount')} />
                <Select label="Transfer Mode" options={modeOptions} error={errors.mode?.message} {...register('mode')} />
              </div>
              <Input label="Remarks (optional)" placeholder="e.g. Rent payment" {...register('remarks')} />
              {watchAmt && parseFloat(watchAmt) > 0 && <div className="flex justify-between text-sm p-3 bg-gray-50 rounded-xl"><span className="text-gray-500">Amount</span><span className="font-semibold">{formatCurrency(rupeesToPaise(watchAmt))}</span></div>}
              <Button type="submit" fullWidth size="lg" loading={submitting}><Send className="h-4 w-4" />Send Money</Button>
            </CardContent>
          </Card>
        </form>
      )}
    </div>
  )
}
