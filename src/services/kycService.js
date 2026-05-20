import { collection, doc, addDoc, getDoc, getDocs, updateDoc, query, where, serverTimestamp } from 'firebase/firestore'
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { privateDb, privateStorage } from '@/config/firebasePrivate'
import { BANK_ID, KYC_STATUS } from '@/config/constants'

export async function submitKYC(customerId, files) {
  const docs = []
  for (const file of files) {
    const r = ref(privateStorage, `kyc/${customerId}/${Date.now()}_${file.name}`)
    await uploadBytes(r, file)
    docs.push({ name:file.name, url:await getDownloadURL(r), docType:file.docType||'other' })
  }
  const ref2 = await addDoc(collection(privateDb,'kyc_requests'), {
    customerId, bankId:BANK_ID, documents:docs,
    status:KYC_STATUS.PENDING, adminNote:'', submittedAt:serverTimestamp(), reviewedAt:null,
  })
  return ref2.id
}

export async function getKYCRequests(statusFilter='all') {
  const q = statusFilter==='all'
    ? query(collection(privateDb,'kyc_requests'), where('bankId','==',BANK_ID))
    : query(collection(privateDb,'kyc_requests'), where('bankId','==',BANK_ID), where('status','==',statusFilter))
  const snap = await getDocs(q)
  return snap.docs.map(d => ({ kycId:d.id, ...d.data() }))
    .sort((a,b) => (b.submittedAt?.toMillis()||0)-(a.submittedAt?.toMillis()||0))
}

export async function reviewKYC(kycId, action, adminNote, adminId) {
  await updateDoc(doc(privateDb,'kyc_requests',kycId), {
    status: action, adminNote:adminNote||'', reviewedBy:adminId, reviewedAt:serverTimestamp(),
  })
}

export async function getCustomerKYC(customerId) {
  const q = query(collection(privateDb,'kyc_requests'), where('customerId','==',customerId))
  const snap = await getDocs(q)
  return snap.empty ? null : { kycId:snap.docs[0].id, ...snap.docs[0].data() }
}
