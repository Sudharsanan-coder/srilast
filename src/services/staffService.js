import { createUserWithEmailAndPassword } from 'firebase/auth'
import { doc, setDoc, getDoc, getDocs, updateDoc, collection, query, where, serverTimestamp } from 'firebase/firestore'
import { privateAuth, privateDb } from '@/config/firebasePrivate'
import { BANK_ID } from '@/config/constants'

export async function createStaff({ name, email, password, role }) {
  const cred = await createUserWithEmailAndPassword(privateAuth, email, password)
  await setDoc(doc(privateDb,'staff',cred.user.uid), {
    uid:cred.user.uid, name, email, role, bankId:BANK_ID, isActive:true, createdAt:serverTimestamp(),
  })
  return cred.user.uid
}

export async function getStaffByUid(uid) {
  const snap = await getDoc(doc(privateDb,'staff',uid))
  return snap.exists() ? { uid:snap.id, ...snap.data() } : null
}

export async function getAllStaff() {
  const snap = await getDocs(query(collection(privateDb,'staff'), where('bankId','==',BANK_ID)))
  return snap.docs.map(d => ({ uid:d.id, ...d.data() }))
}

export async function toggleStaffActive(uid, isActive) {
  await updateDoc(doc(privateDb,'staff',uid), { isActive })
}

export async function getSystemStats() {
  const [accounts, customers, transactions, loans] = await Promise.all([
    getDocs(query(collection(privateDb,'accounts'),    where('bankId','==',BANK_ID))),
    getDocs(query(collection(privateDb,'customers'),   where('bankId','==',BANK_ID))),
    getDocs(query(collection(privateDb,'transactions'),where('fromBankId','==',BANK_ID))),
    getDocs(query(collection(privateDb,'loans'),       where('bankId','==',BANK_ID))),
  ])
  const totalDeposits = accounts.docs.reduce((s,d) => s+(d.data().balance||0), 0)
  const activeLoans = loans.docs.filter(d => d.data().status==='disbursed')
  const totalLoanAmount = activeLoans.reduce((s,d) => s+(d.data().amount||0), 0)
  return {
    totalAccounts: accounts.size, totalCustomers: customers.size,
    totalTransactions: transactions.size, totalLoans: loans.size,
    activeLoans: activeLoans.length, totalDeposits, totalLoanAmount,
  }
}
