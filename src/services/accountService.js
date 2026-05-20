import { collection, doc, addDoc, getDoc, getDocs, updateDoc, query, where, serverTimestamp } from 'firebase/firestore'
import { privateDb } from '@/config/firebasePrivate'
import { BANK_ID, IFSC_CODE } from '@/config/constants'
import { generateAccountNumber, rupeesToPaise } from '@/utils/formatters'
import { hubService } from './hubService'

export async function getAllAccounts() {
  const q = query(collection(privateDb,'accounts'), where('bankId','==',BANK_ID))
  const snap = await getDocs(q)
  return snap.docs.map(d => ({ accountId: d.id, ...d.data() }))
}

export async function getAccountById(id) {
  const snap = await getDoc(doc(privateDb,'accounts', id))
  return snap.exists() ? { accountId: snap.id, ...snap.data() } : null
}

export async function getAccountsByCustomer(customerId) {
  const q = query(collection(privateDb,'accounts'), where('customerId','==',customerId), where('bankId','==',BANK_ID))
  const snap = await getDocs(q)
  return snap.docs.map(d => ({ accountId: d.id, ...d.data() }))
}

export async function getAccountByNumber(accountNumber) {
  const q = query(collection(privateDb,'accounts'), where('accountNumber','==',accountNumber), where('bankId','==',BANK_ID))
  const snap = await getDocs(q)
  if (snap.empty) return null
  return { accountId: snap.docs[0].id, ...snap.docs[0].data() }
}

export async function updateAccountStatus(accountId, status) {
  await updateDoc(doc(privateDb,'accounts', accountId), { status, updatedAt: serverTimestamp() })
}

export async function setTransferLimit(accountId, limitRupees) {
  await updateDoc(doc(privateDb,'accounts', accountId), { transferLimit: rupeesToPaise(limitRupees), updatedAt: serverTimestamp() })
}

export async function createStaffAccount(data, staffId) {
  const accountNumber = generateAccountNumber()
  const accDoc = await addDoc(collection(privateDb,'accounts'), {
    customerId: data.customerId, bankId: BANK_ID, accountNumber,
    ifscCode: IFSC_CODE, accountType: data.accountType,
    balance: rupeesToPaise(data.initialDeposit||0), status: 'active',
    transferLimit: rupeesToPaise(50000), createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
  })
  try {
    await hubService.registerPublicAccount({ accountId: accDoc.id, bankId: BANK_ID, maskedAccountNumber: accountNumber.slice(-4).padStart(accountNumber.length,'•'), ifscCode: IFSC_CODE })
  } catch {}
  return { accountId: accDoc.id, accountNumber }
}
