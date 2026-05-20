import { collection, doc, addDoc, setDoc, getDoc, getDocs, updateDoc, query, where, serverTimestamp } from 'firebase/firestore'
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { privateDb, privateStorage } from '@/config/firebasePrivate'
import { BANK_ID, IFSC_CODE, APP_STATUS } from '@/config/constants'
import { generateAccountNumber, rupeesToPaise } from '@/utils/formatters'

export async function submitApplication(data, documents, uid) {
  const docUrls = []
  for (const file of documents) {
    const r = ref(privateStorage, `kyc/${uid}/${Date.now()}_${file.name}`)
    await uploadBytes(r, file)
    docUrls.push({ name: file.name, url: await getDownloadURL(r), type: file.type })
  }

  await setDoc(doc(privateDb, 'customer_applications', uid), {
    uid, bankId: BANK_ID,
    fullName: data.fullName, email: data.email, phone: data.phone,
    pan: data.pan.toUpperCase(), aadhaarLast4: data.aadhaarLast4,
    dob: data.dob, address: data.address, city: data.city,
    state: data.state, pincode: data.pincode,
    nomineeName: data.nomineeName, nomineeRelation: data.nomineeRelation,
    accountType: data.accountType,
    initialDeposit: rupeesToPaise(data.initialDeposit),
    documents: docUrls,
    status: APP_STATUS.PENDING,
    adminNote: '', createdAt: serverTimestamp(), reviewedAt: null,
  })
  return uid
}

export async function getApplications(statusFilter = 'all') {
  let q = statusFilter === 'all'
    ? query(collection(privateDb,'customer_applications'), where('bankId','==',BANK_ID))
    : query(collection(privateDb,'customer_applications'), where('bankId','==',BANK_ID), where('status','==',statusFilter))
  const snap = await getDocs(q)
  return snap.docs.map(d => ({ appId: d.id, ...d.data() }))
    .sort((a,b) => (b.createdAt?.toMillis()||0)-(a.createdAt?.toMillis()||0))
}

export async function getApplicationById(uid) {
  const snap = await getDoc(doc(privateDb,'customer_applications', uid))
  return snap.exists() ? { appId: snap.id, ...snap.data() } : null
}

export async function reviewApplication(uid, action, adminNote, adminId) {
  const appSnap = await getDoc(doc(privateDb,'customer_applications', uid))
  if (!appSnap.exists()) throw new Error('Application not found')
  const app = appSnap.data()

  await updateDoc(doc(privateDb,'customer_applications', uid), {
    status: action, adminNote: adminNote||'', reviewedBy: adminId, reviewedAt: serverTimestamp()
  })

  let accountNumber = null

  if (action === APP_STATUS.APPROVED) {
    // Create customer document (Firebase Auth account already created during registration)
    await setDoc(doc(privateDb,'customers', uid), {
      uid, bankId: BANK_ID, fullName: app.fullName, email: app.email,
      phone: app.phone, pan: app.pan, aadhaarLast4: app.aadhaarLast4,
      dob: app.dob, address: app.address, city: app.city,
      state: app.state, pincode: app.pincode,
      nomineeName: app.nomineeName, nomineeRelation: app.nomineeRelation,
      status: 'active', createdAt: serverTimestamp(),
    })

    // Create account
    accountNumber = generateAccountNumber()
    const accRef = await addDoc(collection(privateDb,'accounts'), {
      customerId: uid, bankId: BANK_ID, accountNumber, ifscCode: IFSC_CODE,
      accountType: app.accountType, balance: app.initialDeposit,
      status: 'active', transferLimit: rupeesToPaise(50000),
      createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
    })

    // Credit initial deposit as a transaction
    await addDoc(collection(privateDb,'transactions'), {
      transferId: `INIT_${accRef.id}`, type: 'initial_deposit', direction: 'credit',
      fromAccountId: 'BANK_RESERVE', toAccountId: accRef.id,
      fromBankId: BANK_ID, toBankId: BANK_ID,
      amount: app.initialDeposit, currency: 'INR', mode: 'internal',
      status: 'completed', remarks: 'Account opening deposit',
      createdAt: serverTimestamp(), completedAt: serverTimestamp(), failureReason: null,
    })

    // Update application with account number
    await updateDoc(doc(privateDb,'customer_applications', uid), { accountNumber })
  }

  return { accountNumber }
}

export async function getAllCustomers() {
  const q = query(collection(privateDb,'customers'), where('bankId','==',BANK_ID))
  const snap = await getDocs(q)
  return snap.docs.map(d => ({ customerId: d.id, ...d.data() }))
}

export async function getCustomerById(uid) {
  const snap = await getDoc(doc(privateDb,'customers', uid))
  return snap.exists() ? { customerId: snap.id, ...snap.data() } : null
}

export async function updateCustomerProfile(uid, data) {
  await updateDoc(doc(privateDb,'customers', uid), { ...data, updatedAt: serverTimestamp() })
}
