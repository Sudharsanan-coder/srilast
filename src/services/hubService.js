import { collection, doc, setDoc, updateDoc, onSnapshot, query, where, getDocs, serverTimestamp } from 'firebase/firestore'
import { hubDb } from '@/config/firebaseHub'
import { BANK_ID, BANK_NAME, IFSC_CODE } from '@/config/constants'

export const hubService = {
  async writeTransfer(t) {
    await setDoc(doc(hubDb,'interbank_transfers',t.transferId), {
      ...t, status:'pending', createdAt:serverTimestamp(), completedAt:null, failureReason:null,
    })
  },
  async updateStatus(transferId, status, failureReason=null) {
    await updateDoc(doc(hubDb,'interbank_transfers',transferId), {
      status, completedAt: status==='completed'?serverTimestamp():null, failureReason,
    })
  },
  listenIncoming(onTransfer) {
    const q = query(collection(hubDb,'interbank_transfers'), where('toBankId','==',BANK_ID), where('status','==','pending'))
    return onSnapshot(q, snap => {
      snap.docChanges().forEach(change => {
        if (change.type==='added'||change.type==='modified') onTransfer({ transferId:change.doc.id, ...change.doc.data() })
      })
    })
  },
  listenTransferStatus(transferId, onUpdate) {
    return onSnapshot(doc(hubDb,'interbank_transfers',transferId), snap => {
      if (snap.exists()) onUpdate({ transferId:snap.id, ...snap.data() })
    })
  },
  async getBanks() {
    const snap = await getDocs(query(collection(hubDb,'banks'), where('isActive','==',true)))
    return snap.docs.map(d => ({ bankId:d.id, ...d.data() }))
  },
  async registerPublicAccount(acct) {
    await setDoc(doc(hubDb,'public_accounts',acct.accountId), { ...acct, isActive:true })
  },
  async syncBank() {
    await setDoc(doc(hubDb,'banks',BANK_ID), { bankId:BANK_ID, bankName:BANK_NAME, ifscPrefix:IFSC_CODE.slice(0,4), isActive:true })
  },
}
