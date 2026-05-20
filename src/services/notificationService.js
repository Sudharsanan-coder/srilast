import { collection, addDoc, getDocs, updateDoc, doc, query, where, onSnapshot, writeBatch, serverTimestamp } from 'firebase/firestore'
import { privateDb } from '@/config/firebasePrivate'

export function listenUnread(onChange) {
  const q = query(collection(privateDb,'notifications'), where('isRead','==',false))
  return onSnapshot(q, snap => {
    onChange(snap.docs.map(d => ({ notifId:d.id, ...d.data() }))
      .sort((a,b) => (b.createdAt?.toMillis()||0)-(a.createdAt?.toMillis()||0)))
  })
}

export async function getAllNotifications() {
  const snap = await getDocs(collection(privateDb,'notifications'))
  return snap.docs.map(d => ({ notifId:d.id, ...d.data() }))
    .sort((a,b) => (b.createdAt?.toMillis()||0)-(a.createdAt?.toMillis()||0))
}

export async function markAllRead() {
  const snap = await getDocs(query(collection(privateDb,'notifications'), where('isRead','==',false)))
  const batch = writeBatch(privateDb)
  snap.docs.forEach(d => batch.update(d.ref, { isRead:true }))
  await batch.commit()
}

export async function markOneRead(notifId) {
  await updateDoc(doc(privateDb,'notifications',notifId), { isRead:true })
}

export async function createNotification(data) {
  await addDoc(collection(privateDb,'notifications'), { ...data, isRead:false, createdAt:serverTimestamp() })
}
