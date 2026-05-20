import { useState, useEffect } from 'react'
import { CreditCard, Copy, ArrowUpRight, ArrowDownLeft, ChevronDown, ChevronUp } from 'lucide-react'
import { toast } from 'sonner'
import { Card, CardHeader, CardContent } from '@/components/ui/Card'
import { Badge, getStatusBadge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { getAccountsByCustomer } from '@/services/accountService'
import { getAccountTransactions } from '@/services/transactionService'
import { useAuth } from '@/context/AuthContext'
import { formatCurrency, formatDateTime, maskAccount } from '@/utils/formatters'
import { cn } from '@/lib/cn'

export default function CustomerAccounts() {
  const { customer } = useAuth()
  const [accounts, setAccounts] = useState([])
  const [expanded, setExpanded] = useState(null)
  const [txns, setTxns] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (customer?.uid) getAccountsByCustomer(customer.uid).then(setAccounts).finally(() => setLoading(false))
  }, [customer?.uid])

  const toggleExpand = async (accountId) => {
    if (expanded === accountId) { setExpanded(null); return }
    setExpanded(accountId)
    if (!txns[accountId]) {
      const t = await getAccountTransactions(accountId)
      setTxns(prev => ({ ...prev, [accountId]: t }))
    }
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div><h2 className="text-xl font-semibold text-gray-900">My Accounts</h2><p className="text-sm text-gray-500 mt-0.5">{accounts.length} account{accounts.length !== 1 ? 's' : ''}</p></div>

      {loading ? (
        <div className="space-y-4">{[1, 2].map(i => <div key={i} className="skeleton h-40 rounded-2xl" />)}</div>
      ) : accounts.length === 0 ? (
        <EmptyState icon={<CreditCard className="h-8 w-8" />} title="No accounts yet" description="Your accounts will appear here after approval." />
      ) : (
        <div className="space-y-4">
          {accounts.map(a => {
            const isExpanded = expanded === a.accountId
            const { variant, label } = getStatusBadge(a.status)
            const accountTxns = txns[a.accountId] || []
            return (
              <Card key={a.accountId}>
                <CardContent>
                  {/* Account Card Header */}
                  <div className="flex flex-col sm:flex-row sm:items-start gap-4 justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <Badge variant={variant} dot>{label}</Badge>
                        <Badge variant={a.accountType === 'savings' ? 'info' : 'purple'} className="capitalize">{a.accountType}</Badge>
                      </div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-xl font-mono font-semibold text-gray-900">{a.accountNumber}</h3>
                        <button onClick={() => { navigator.clipboard.writeText(a.accountNumber); toast.success('Copied!') }} className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"><Copy className="h-4 w-4" /></button>
                      </div>
                      <p className="text-xs text-gray-400 mt-1">IFSC: {a.ifscCode}</p>
                    </div>
                    <div className="text-left sm:text-right">
                      <p className="text-xs text-gray-500">Available Balance</p>
                      <p className="text-2xl font-semibold text-gray-900">{formatCurrency(a.balance)}</p>
                      {a.transferLimit && <p className="text-xs text-gray-400 mt-1">Limit: {formatCurrency(a.transferLimit)}</p>}
                    </div>
                  </div>

                  <button onClick={() => toggleExpand(a.accountId)} className="mt-4 flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 font-medium">
                    {isExpanded ? <><ChevronUp className="h-3 w-3" />Hide transactions</> : <><ChevronDown className="h-3 w-3" />View transactions</>}
                  </button>

                  {isExpanded && (
                    <div className="mt-4 border-t border-gray-50 pt-4">
                      {accountTxns.length === 0 ? <p className="text-sm text-gray-400 text-center py-4">No transactions for this account.</p> : (
                        <div className="space-y-2">
                          {accountTxns.slice(0, 8).map(txn => {
                            const isCredit = txn.direction === 'credit'
                            return (
                              <div key={txn.transactionId} className="flex items-center gap-3 py-2">
                                <div className={cn('h-8 w-8 rounded-lg flex items-center justify-center flex-shrink-0', isCredit ? 'bg-emerald-50' : 'bg-red-50')}>
                                  {isCredit ? <ArrowDownLeft className="h-3.5 w-3.5 text-emerald-600" /> : <ArrowUpRight className="h-3.5 w-3.5 text-red-500" />}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-xs font-medium text-gray-900 truncate">{txn.remarks || (isCredit ? `From ${txn.fromBankId}` : `To ${txn.toBankId}`)}</p>
                                  <p className="text-xs text-gray-400">{formatDateTime(txn.createdAt)}</p>
                                </div>
                                <p className={cn('text-sm font-semibold', isCredit ? 'text-emerald-600' : 'text-gray-900')}>{isCredit ? '+' : '-'}{formatCurrency(txn.amount)}</p>
                              </div>
                            )
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
