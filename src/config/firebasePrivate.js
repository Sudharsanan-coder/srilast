import { initializeApp, getApps, getApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'

const cfg = {
  apiKey:            import.meta.env.VITE_PRIVATE_API_KEY,
  authDomain:        import.meta.env.VITE_PRIVATE_AUTH_DOMAIN,
  projectId:         import.meta.env.VITE_PRIVATE_PROJECT_ID,
  storageBucket:     import.meta.env.VITE_PRIVATE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_PRIVATE_MESSAGING_SENDER_ID,
  appId:             import.meta.env.VITE_PRIVATE_APP_ID,
}

const app = getApps().find(a => a.name === 'private') ? getApp('private') : initializeApp(cfg, 'private')
export const privateAuth    = getAuth(app)
export const privateDb      = getFirestore(app)
export const privateStorage = getStorage(app)
export default app
