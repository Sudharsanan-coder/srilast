import { EMAIL_SERVER_URL } from '@/config/constants'

async function send(endpoint, data) {
  try {
    const res = await fetch(`${EMAIL_SERVER_URL}${endpoint}`, {
      method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data),
    })
    return await res.json()
  } catch (e) {
    console.warn('Email service unavailable:', e.message)
    return { success:false }
  }
}

export const emailService = {
  accountStatus: (action, data) => send('/api/email/account-status', { action, ...data }),
  loanStatus:    (action, data) => send('/api/email/loan-status',    { action, ...data }),
  kycStatus:     (action, data) => send('/api/email/kyc-status',     { action, ...data }),
}
