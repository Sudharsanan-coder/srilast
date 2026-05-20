import { signInWithEmailAndPassword, signOut, createUserWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth'
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore'
import { privateAuth, privateDb } from '@/config/firebasePrivate'
import { hubAuth } from '@/config/firebaseHub'
import { HUB_BANK_EMAIL, HUB_BANK_PASSWORD, BANK_ID, ROLES } from '@/config/constants'

export async function staffLogin(email, password) {
  const cred = await signInWithEmailAndPassword(privateAuth, email, password)
  const staffDoc = await getDoc(doc(privateDb, 'staff', cred.user.uid))
  if (!staffDoc.exists()) throw new Error('Staff account not found. Contact administrator.')
  const staff = staffDoc.data()
  if (!staff.isActive) throw new Error('Account deactivated. Contact administrator.')
  if (!staff.role) throw new Error('Role not configured.')
  // Connect hub
  await signInWithEmailAndPassword(hubAuth, HUB_BANK_EMAIL, HUB_BANK_PASSWORD).catch(() => {})
  return { user: cred.user, staff: { uid: cred.user.uid, ...staff }, type: 'staff' }
}

export async function customerLogin(email, password) {
  const cred = await signInWithEmailAndPassword(privateAuth, email, password)
  const custDoc = await getDoc(doc(privateDb, 'customers', cred.user.uid))
  if (!custDoc.exists()) throw new Error('Customer account not found.')
  const customer = custDoc.data()
  if (customer.status !== 'active') throw new Error('Account not yet active. Approval pending.')
  return { user: cred.user, customer: { uid: cred.user.uid, ...customer }, type: 'customer' }
}

export async function logoutAll() {
  await Promise.allSettled([signOut(privateAuth), signOut(hubAuth)])
}

export async function resetPassword(email) {
  await sendPasswordResetEmail(privateAuth, email)
}

export async function createCustomerAuthAccount(email, password) {
  const cred = await createUserWithEmailAndPassword(privateAuth, email, password)
  return cred.user.uid
}

export function mapAuthError(err) {
  const c = err.code || ''
  if (c.includes('user-not-found') || c.includes('wrong-password') || c.includes('invalid-credential')) return 'Invalid email or password.'
  if (c.includes('too-many-requests')) return 'Too many attempts. Please wait.'
  if (c.includes('network')) return 'Network error. Check connection.'
  return err.message || 'Unexpected error.'
}
