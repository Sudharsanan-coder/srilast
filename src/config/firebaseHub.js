import { initializeApp, getApps, getApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const cfg = {
  apiKey:            import.meta.env.VITE_HUB_API_KEY,
  authDomain:        import.meta.env.VITE_HUB_AUTH_DOMAIN,
  projectId:         import.meta.env.VITE_HUB_PROJECT_ID,
  storageBucket:     import.meta.env.VITE_HUB_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_HUB_MESSAGING_SENDER_ID,
  appId:             import.meta.env.VITE_HUB_APP_ID,
}

const app = getApps().find(a => a.name === 'hub') ? getApp('hub') : initializeApp(cfg, 'hub')
export const hubAuth = getAuth(app)
export const hubDb   = getFirestore(app)
export default app
