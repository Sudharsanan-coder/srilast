import { collection, addDoc, getDocs, query, where, serverTimestamp } from 'firebase/firestore'
import { privateDb } from '@/config/firebasePrivate'
import { BANK_ID } from '@/config/constants'

export const auditService = {
  async log({ staffId, action, targetId, targetType }) {
    await addDoc(collection(privateDb,'audit_logs'), {
      staffId, action, targetId, targetType, bankId:BANK_ID, createdAt:serverTimestamp(),
    })
  },
  async getLogs() {
    const snap = await getDocs(query(collection(privateDb,'audit_logs'), where('bankId','==',BANK_ID)))
    return snap.docs.map(d => ({ logId:d.id, ...d.data() }))
      .sort((a,b) => (b.createdAt?.toMillis()||0)-(a.createdAt?.toMillis()||0))
  },
}
