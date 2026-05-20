import { collection, doc, addDoc, setDoc, getDocs, query, where, serverTimestamp } from 'firebase/firestore'
import { privateDb } from '@/config/firebasePrivate'
import { BANK_ID } from '@/config/constants'

export async function getPortfolioData(customerId) {
  const [accounts, transactions, loans] = await Promise.all([
    getDocs(query(collection(privateDb,'accounts'),    where('customerId','==',customerId), where('bankId','==',BANK_ID))),
    getDocs(query(collection(privateDb,'transactions'),where('fromBankId','==',BANK_ID))),
    getDocs(query(collection(privateDb,'loans'),       where('customerId','==',customerId))),
  ])

  const accts = accounts.docs.map(d => ({ accountId:d.id, ...d.data() }))
  const allTxns = transactions.docs.map(d => ({ ...d.data() }))
  const myAccountIds = new Set(accts.map(a => a.accountId))
  const myTxns = allTxns.filter(t => myAccountIds.has(t.fromAccountId)||myAccountIds.has(t.toAccountId))
  const loanDocs = loans.docs.map(d => ({ loanId:d.id, ...d.data() }))

  const totalBalance = accts.reduce((s,a) => s+(a.balance||0), 0)
  const totalLoans   = loanDocs.filter(l => l.status==='disbursed').reduce((s,l) => s+(l.remainingAmount||l.amount||0), 0)
  const netWorth     = totalBalance - totalLoans

  // Monthly income vs expenses (last 6 months)
  const now = new Date()
  const monthly = []
  for (let i=5; i>=0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth()-i, 1)
    const label = d.toLocaleString('en-IN',{month:'short',year:'2-digit'})
    const monthTxns = myTxns.filter(t => {
      const td = t.createdAt?.toDate?.()
      return td && td.getMonth()===d.getMonth() && td.getFullYear()===d.getFullYear()
    })
    const income  = monthTxns.filter(t => myAccountIds.has(t.toAccountId)   && t.direction==='credit').reduce((s,t) => s+t.amount,0)
    const expense = monthTxns.filter(t => myAccountIds.has(t.fromAccountId) && t.direction==='debit').reduce((s,t) => s+t.amount,0)
    monthly.push({ label, income, expense })
  }

  // Category spending (simulate from transaction remarks)
  const categories = [
    { name:'Transfers',   value: myTxns.filter(t=>t.type==='transfer').reduce((s,t)=>s+t.amount,0) },
    { name:'Loan EMI',    value: myTxns.filter(t=>t.type==='loan_repayment').reduce((s,t)=>s+t.amount,0) },
    { name:'Others',      value: myTxns.filter(t=>!['transfer','loan_repayment'].includes(t.type)).reduce((s,t)=>s+t.amount,0) },
  ].filter(c => c.value > 0)

  return { accts, loanDocs, totalBalance, totalLoans, netWorth, monthly, categories, myTxns }
}
