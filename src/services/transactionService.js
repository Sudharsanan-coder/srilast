import { collection, doc, addDoc, getDoc, getDocs, updateDoc, runTransaction, query, where, serverTimestamp } from 'firebase/firestore'
import { privateDb } from '@/config/firebasePrivate'
import { BANK_ID, TX_STATUS, TX_DIR } from '@/config/constants'
import { generateTransferId } from '@/utils/formatters'
import { hubService } from './hubService'
import { auditService } from './auditService'

export async function executeInternalTransfer({ fromAccountId, toAccountId, amount, mode, staffId, customerId, remarks }) {
  const transferId = generateTransferId()
  await runTransaction(privateDb, async txn => {
    const fromSnap = await txn.get(doc(privateDb,'accounts',fromAccountId))
    const toSnap   = await txn.get(doc(privateDb,'accounts',toAccountId))
    if (!fromSnap.exists()) throw new Error('Source account not found')
    if (!toSnap.exists())   throw new Error('Destination account not found')
    const from = fromSnap.data(), to = toSnap.data()
    if (from.status !== 'active') throw new Error('Source account is not active')
    if (to.status !== 'active')   throw new Error('Destination account is not active')
    if (from.balance < amount)    throw new Error('Insufficient balance')
    if (from.transferLimit && amount > from.transferLimit) throw new Error(`Exceeds transfer limit of ₹${from.transferLimit/100}`)
    txn.update(doc(privateDb,'accounts',fromAccountId), { balance: from.balance - amount, updatedAt: serverTimestamp() })
    txn.update(doc(privateDb,'accounts',toAccountId),   { balance: to.balance + amount,   updatedAt: serverTimestamp() })
    const base = { transferId, type:'transfer', fromAccountId, toAccountId, fromBankId:BANK_ID, toBankId:BANK_ID, amount, currency:'INR', mode, status:'completed', remarks:remarks||'', createdAt:serverTimestamp(), completedAt:serverTimestamp(), failureReason:null }
    txn.set(doc(privateDb,'transactions',`${transferId}_D`), { ...base, direction: TX_DIR.DEBIT  })
    txn.set(doc(privateDb,'transactions',`${transferId}_C`), { ...base, direction: TX_DIR.CREDIT })
  })
  if (staffId) await auditService.log({ staffId, action:'internal_transfer', targetId:transferId, targetType:'transaction' })
  return transferId
}

export async function debitForInterbankTransfer({ fromAccountId, toAccountId, toBankId, amount, mode, staffId, customerId, remarks }) {
  const transferId = generateTransferId()
  await runTransaction(privateDb, async txn => {
    const fromSnap = await txn.get(doc(privateDb,'accounts',fromAccountId))
    if (!fromSnap.exists()) throw new Error('Source account not found')
    const from = fromSnap.data()
    if (from.status !== 'active') throw new Error('Source account is not active')
    if (from.balance < amount)    throw new Error('Insufficient balance')
    if (from.transferLimit && amount > from.transferLimit) throw new Error('Exceeds transfer limit')
    txn.update(doc(privateDb,'accounts',fromAccountId), { balance: from.balance - amount, updatedAt: serverTimestamp() })
    txn.set(doc(privateDb,'transactions', transferId), {
      transactionId:transferId, transferId, type:'transfer', direction:TX_DIR.DEBIT,
      fromAccountId, toAccountId, fromBankId:BANK_ID, toBankId,
      amount, currency:'INR', mode, status:'pending', remarks:remarks||'',
      createdAt:serverTimestamp(), completedAt:null, failureReason:null,
    })
  })
  return transferId
}

export async function updateOutgoingTxnStatus(transferId, status, failureReason = null) {
  const ref = doc(privateDb,'transactions', transferId)
  const snap = await getDoc(ref)
  if (!snap.exists()) return
  await updateDoc(ref, { status, completedAt: status==='completed' ? serverTimestamp() : null, failureReason })
  if (status === 'failed') {
    const tx = snap.data()
    await runTransaction(privateDb, async t => {
      const accRef = doc(privateDb,'accounts', tx.fromAccountId)
      const accSnap = await t.get(accRef)
      if (accSnap.exists()) t.update(accRef, { balance: accSnap.data().balance + tx.amount, updatedAt: serverTimestamp() })
    })
  }
}

export async function processIncomingTransfer(transfer) {
  const { transferId, fromBankId, fromAccountId, toAccountId, amount, currency, mode } = transfer
  const existingSnap = await getDoc(doc(privateDb,'transactions',`${transferId}_IN`))
  if (existingSnap.exists()) return false

  await runTransaction(privateDb, async txn => {
    const toSnap = await txn.get(doc(privateDb,'accounts', toAccountId))
    if (!toSnap.exists()) throw new Error('Destination not found')
    const to = toSnap.data()
    if (to.status !== 'active') throw new Error('Destination account not active')
    txn.update(doc(privateDb,'accounts',toAccountId), { balance: to.balance + amount, updatedAt: serverTimestamp() })
    txn.set(doc(privateDb,'transactions',`${transferId}_IN`), {
      transactionId:`${transferId}_IN`, transferId, type:'transfer', direction:TX_DIR.CREDIT,
      fromAccountId, toAccountId, fromBankId, toBankId:BANK_ID,
      amount, currency:currency||'INR', mode, status:'completed',
      createdAt:serverTimestamp(), completedAt:serverTimestamp(), failureReason:null,
    })
  })

  await addDoc(collection(privateDb,'notifications'), {
    bankId:BANK_ID, toAccountId, type:'credit',
    message:`Received ${(amount/100).toLocaleString('en-IN',{style:'currency',currency:'INR'})} from ${fromBankId} via ${mode?.toUpperCase()}`,
    relatedTxnId:`${transferId}_IN`, isRead:false, createdAt:serverTimestamp(),
  })
  return true
}

export async function getAllTransactions() {
  const q1 = getDocs(query(collection(privateDb,'transactions'), where('fromBankId','==',BANK_ID)))
  const q2 = getDocs(query(collection(privateDb,'transactions'), where('toBankId','==',BANK_ID)))
  const [s1,s2] = await Promise.all([q1,q2])
  const map = new Map()
  ;[...s1.docs,...s2.docs].forEach(d => map.set(d.id, { transactionId:d.id, ...d.data() }))
  return Array.from(map.values()).sort((a,b) => (b.createdAt?.toMillis()||0)-(a.createdAt?.toMillis()||0))
}

export async function getAccountTransactions(accountId) {
  const [s1,s2] = await Promise.all([
    getDocs(query(collection(privateDb,'transactions'), where('fromAccountId','==',accountId))),
    getDocs(query(collection(privateDb,'transactions'), where('toAccountId','==',accountId))),
  ])
  const map = new Map()
  ;[...s1.docs,...s2.docs].forEach(d => map.set(d.id, { transactionId:d.id, ...d.data() }))
  return Array.from(map.values()).sort((a,b) => (b.createdAt?.toMillis()||0)-(a.createdAt?.toMillis()||0))
}

import { addDoc } from 'firebase/firestore'
