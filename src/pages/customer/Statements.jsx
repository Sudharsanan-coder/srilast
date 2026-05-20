import { useState, useEffect } from 'react'
import { FileText, Download } from 'lucide-react'
import { Card, CardHeader, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Select'
import { EmptyState } from '@/components/ui/EmptyState'
import { getAccountsByCustomer } from '@/services/accountService'
import { getAccountTransactions } from '@/services/transactionService'
import { useAuth } from '@/context/AuthContext'
import { formatCurrency, formatDateTime, maskAccount, BANK_NAME } from '@/utils/formatters'
import { BANK_NAME as BN, IFSC_CODE } from '@/config/constants'
import { cn } from '@/lib/cn'

export default function Statements() {
  const { customer } = useAuth()
  const [accounts, setAccounts] = useState([])
  const [selectedAccountId, setSelectedAccountId] = useState('')
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [fetching, setFetching] = useState(false)

  useEffect(() => {
    if (customer?.uid) getAccountsByCustomer(customer.uid).then(a => { setAccounts(a); if (a.length > 0) setSelectedAccountId(a[0].accountId) }).finally(() => setLoading(false))
  }, [customer?.uid])

  useEffect(() => {
    if (!selectedAccountId) return
    setFetching(true)
    getAccountTransactions(selectedAccountId).then(setTransactions).finally(() => setFetching(false))
  }, [selectedAccountId])

  const selectedAccount = accounts.find(a => a.accountId === selectedAccountId)

  const downloadCSV = () => {
    const rows = [
      ['Date', 'Description', 'Type', 'Mode', 'Amount', 'Status'],
      ...transactions.map(t => [
        formatDateTime(t.createdAt),
        t.remarks || (t.direction === 'credit' ? `Received from ${t.fromBankId}` : `Sent to ${t.toBankId}`),
        t.direction === 'credit' ? 'Credit' : 'Debit',
        t.mode?.toUpperCase(),
        (t.direction === 'credit' ? '+' : '-') + (t.amount / 100).toFixed(2),
        t.status,
      ])
    ]
    const csv = rows.map(r => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = `statement_${selectedAccount?.accountNumber}_${Date.now()}.csv`
    a.click(); URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h2 className="text-xl font-semibold text-gray-900">Account Statements</h2><p className="text-sm text-gray-500 mt-0.5">Download your transaction history</p></div>
        {transactions.length > 0 && <Button variant="outline" size="sm" onClick={downloadCSV}><Download className="h-4 w-4" />Download CSV</Button>}
      </div>

      <div className="max-w-xs">
        <Select label="Select Account" options={accounts.map(a => ({ value: a.accountId, label: `${a.accountNumber} — ${formatCurrency(a.balance)}` }))} value={selectedAccountId} onChange={e => setSelectedAccountId(e.target.value)} />
      </div>

      {selectedAccount && (
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold text-gray-900">{BN}</h3>
                <p className="text-xs text-gray-400 mt-0.5">IFSC: {IFSC_CODE} · Account: {selectedAccount.accountNumber}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-400">Current Balance</p>
                <p className="text-lg font-semibold text-gray-900">{formatCurrency(selectedAccount.balance)}</p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {fetching ? <div className="p-6 space-y-3">{[1,2,3,4].map(i=><div key={i} className="skeleton h-10 rounded-xl"/>)}</div> :
             transactions.length === 0 ? <EmptyState icon={<FileText className="h-8 w-8" />} title="No transactions" description="Your statement will appear here once you have transactions." /> : (
              <>
                <div className="hidden md:grid grid-cols-5 gap-4 px-6 py-3 border-b border-gray-50 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  <span className="col-span-2">Description</span><span>Date</span><span>Mode</span><span>Amount</span>
                </div>
                <div className="divide-y divide-gray-50">
                  {transactions.map(txn => {
                    const isCredit = txn.direction === 'credit'
                    return (
                      <div key={txn.transactionId} className="grid grid-cols-1 md:grid-cols-5 gap-1 md:gap-4 items-center px-6 py-3.5">
                        <div className="col-span-2">
                          <p className="text-sm text-gray-900 truncate">{txn.remarks || (isCredit ? `Received from ${txn.fromBankId}` : `Sent to ${txn.toBankId}`)}</p>
                        </div>
                        <p className="text-xs text-gray-500">{formatDateTime(txn.createdAt)}</p>
                        <p className="text-xs text-gray-500 uppercase">{txn.mode}</p>
                        <p className={cn('text-sm font-semibold', isCredit ? 'text-emerald-600' : 'text-gray-900')}>{isCredit ? '+' : '-'}{formatCurrency(txn.amount)}</p>
                      </div>
                    )
                  })}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
