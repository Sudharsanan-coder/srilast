import { collection, doc, addDoc, getDoc, getDocs, updateDoc, runTransaction, query, where, serverTimestamp } from 'firebase/firestore'
import { privateDb } from '@/config/firebasePrivate'
import { BANK_ID, LOAN_STATUS } from '@/config/constants'
import { rupeesToPaise } from '@/utils/formatters'

export const LOAN_TYPES = [
  { value:'personal',  label:'Personal Loan',  maxAmount:500000,  interestRate:12,  maxTenure:60  },
  { value:'home',      label:'Home Loan',      maxAmount:5000000, interestRate:8.5, maxTenure:300 },
  { value:'vehicle',   label:'Vehicle Loan',   maxAmount:1000000, interestRate:10,  maxTenure:84  },
  { value:'education', label:'Education Loan', maxAmount:2000000, interestRate:9,   maxTenure:120 },
  { value:'gold',      label:'Gold Loan',      maxAmount:300000,  interestRate:11,  maxTenure:24  },
]

export function calcEMI(principalPaise, annualRatePercent, tenureMonths) {
  const P = principalPaise, r = annualRatePercent/12/100, n = tenureMonths
  if (r===0) return Math.round(P/n)
  return Math.round(P * r * Math.pow(1+r,n) / (Math.pow(1+r,n)-1))
}

export function generateRepaymentSchedule(principalPaise, annualRate, tenureMonths, disbursedDate = new Date()) {
  const r = annualRate/12/100
  const emi = calcEMI(principalPaise, annualRate, tenureMonths)
  let balance = principalPaise
  const schedule = []
  for (let i=1; i<=tenureMonths; i++) {
    const interest = Math.round(balance * r)
    const principal = emi - interest
    balance = Math.max(0, balance - principal)
    const dueDate = new Date(disbursedDate)
    dueDate.setMonth(dueDate.getMonth() + i)
    schedule.push({ installment:i, emiAmount:emi, principal, interest, balance, dueDate:dueDate.toISOString(), status:'pending' })
  }
  return schedule
}

export async function applyForLoan(data, customerId) {
  const lt = LOAN_TYPES.find(l => l.value===data.loanType)
  const amount = rupeesToPaise(data.amountRupees)
  const tenure = parseInt(data.tenureMonths)
  const rate = lt?.interestRate || 12
  const emi = calcEMI(amount, rate, tenure)
  const ref = await addDoc(collection(privateDb,'loans'), {
    bankId:BANK_ID, customerId, accountId:data.accountId, loanType:data.loanType,
    amount, tenureMonths:tenure, interestRate:rate, emiAmount:emi,
    purpose:data.purpose||'', status:LOAN_STATUS.PENDING,
    paidEMIs:0, remainingAmount:amount, paidAmount:0,
    createdAt:serverTimestamp(), disbursedAt:null, closedAt:null, adminNote:'',
  })
  return ref.id
}

export async function reviewLoan(loanId, action, adminNote, adminId, customRate) {
  const snap = await getDoc(doc(privateDb,'loans',loanId))
  if (!snap.exists()) throw new Error('Loan not found')
  const loan = snap.data()
  const finalRate = customRate ? parseFloat(customRate) : loan.interestRate
  const newEmi = calcEMI(loan.amount, finalRate, loan.tenureMonths)
  const status = action==='approved' ? LOAN_STATUS.DISBURSED : LOAN_STATUS.REJECTED

  await updateDoc(doc(privateDb,'loans',loanId), {
    status, adminNote:adminNote||'', reviewedBy:adminId,
    interestRate:finalRate, emiAmount:newEmi,
    disbursedAt: action==='approved' ? serverTimestamp() : null,
  })

  if (action==='approved') {
    // Credit to account
    await runTransaction(privateDb, async txn => {
      const accRef = doc(privateDb,'accounts',loan.accountId)
      const accSnap = await txn.get(accRef)
      if (!accSnap.exists()) throw new Error('Account not found')
      txn.update(accRef, { balance: accSnap.data().balance + loan.amount, updatedAt:serverTimestamp() })
    })
    // Credit transaction record
    await addDoc(collection(privateDb,'transactions'), {
      transferId:`LOAN_${loanId}`, type:'loan_disbursement', direction:'credit',
      fromAccountId:'BANK_RESERVE', toAccountId:loan.accountId,
      fromBankId:BANK_ID, toBankId:BANK_ID, amount:loan.amount,
      currency:'INR', mode:'internal', status:'completed',
      remarks:`${loan.loanType} loan disbursement`,
      createdAt:serverTimestamp(), completedAt:serverTimestamp(), failureReason:null,
    })
    // Generate schedule
    const schedule = generateRepaymentSchedule(loan.amount, finalRate, loan.tenureMonths)
    await addDoc(collection(privateDb,'loan_schedules'), {
      loanId, customerId:loan.customerId, bankId:BANK_ID,
      schedule, createdAt:serverTimestamp(),
    })
  }
}

export async function getAllLoans() {
  const snap = await getDocs(query(collection(privateDb,'loans'), where('bankId','==',BANK_ID)))
  return snap.docs.map(d => ({ loanId:d.id, ...d.data() }))
    .sort((a,b) => (b.createdAt?.toMillis()||0)-(a.createdAt?.toMillis()||0))
}

export async function getCustomerLoans(customerId) {
  const snap = await getDocs(query(collection(privateDb,'loans'), where('customerId','==',customerId)))
  return snap.docs.map(d => ({ loanId:d.id, ...d.data() }))
}

export async function getLoanSchedule(loanId) {
  const q = query(collection(privateDb,'loan_schedules'), where('loanId','==',loanId))
  const snap = await getDocs(q)
  return snap.empty ? null : snap.docs[0].data()
}

import { addDoc } from 'firebase/firestore'
