import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { privateAuth } from '@/config/firebasePrivate'
import { hubAuth } from '@/config/firebaseHub'
import { staffLogin, customerLogin, logoutAll, mapAuthError } from '@/services/authService'
import { getStaffByUid } from '@/services/staffService'
import { getCustomerById } from '@/services/customerService'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { HUB_BANK_EMAIL, HUB_BANK_PASSWORD } from '@/config/constants'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser]   = useState(null)
  const [staff, setStaff] = useState(null)
  const [customer, setCustomer] = useState(null)
  const [loading, setLoading] = useState(true)
  const [authError, setAuthError] = useState(null)

  const loginAsStaff = useCallback(async (email, password) => {
    setAuthError(null)
    try {
      const result = await staffLogin(email, password)
      setUser(result.user); setStaff(result.staff); setCustomer(null)
      return { success:true }
    } catch(e) {
      const msg = mapAuthError(e)
      setAuthError(msg); return { success:false, error:msg }
    }
  },[])

  const loginAsCustomer = useCallback(async (email, password) => {
    setAuthError(null)
    try {
      const result = await customerLogin(email, password)
      setUser(result.user); setCustomer(result.customer); setStaff(null)
      return { success:true }
    } catch(e) {
      const msg = mapAuthError(e)
      setAuthError(msg); return { success:false, error:msg }
    }
  },[])

  const logout = useCallback(async () => {
    await logoutAll()
    setUser(null); setStaff(null); setCustomer(null)
  },[])

  useEffect(() => {
    const unsub = onAuthStateChanged(privateAuth, async firebaseUser => {
      if (firebaseUser) {
        try {
          const staffDoc = await getStaffByUid(firebaseUser.uid)
          if (staffDoc?.isActive) {
            setUser(firebaseUser); setStaff(staffDoc); setCustomer(null)
            if (!hubAuth.currentUser) await signInWithEmailAndPassword(hubAuth, HUB_BANK_EMAIL, HUB_BANK_PASSWORD).catch(()=>{})
          } else {
            const custDoc = await getCustomerById(firebaseUser.uid)
            if (custDoc?.status === 'active') {
              setUser(firebaseUser); setCustomer(custDoc); setStaff(null)
            } else {
              await logoutAll(); setUser(null); setStaff(null); setCustomer(null)
            }
          }
        } catch { await logoutAll(); setUser(null); setStaff(null); setCustomer(null) }
      } else {
        setUser(null); setStaff(null); setCustomer(null)
      }
      setLoading(false)
    })
    return unsub
  },[])

  const isAdmin    = staff?.role === 'admin'
  const isManager  = staff?.role === 'manager' || isAdmin
  const isTeller   = !!staff?.role
  const isCustomer = !!customer

  return (
    <AuthContext.Provider value={{ user, staff, customer, loading, authError, isAdmin, isManager, isTeller, isCustomer, loginAsStaff, loginAsCustomer, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
