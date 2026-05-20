export const formatCurrency = (paise) => {
  if (paise == null) return '₹0.00'
  return new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',minimumFractionDigits:2}).format(paise/100)
}
export const rupeesToPaise = (r) => Math.round(parseFloat(r||0)*100)
export const paiseToRupees = (p) => (p||0)/100

export const formatDate = (ts) => {
  if (!ts) return '—'
  const d = ts?.toDate ? ts.toDate() : new Date(ts)
  return new Intl.DateTimeFormat('en-IN',{day:'2-digit',month:'short',year:'numeric'}).format(d)
}
export const formatDateTime = (ts) => {
  if (!ts) return '—'
  const d = ts?.toDate ? ts.toDate() : new Date(ts)
  return new Intl.DateTimeFormat('en-IN',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}).format(d)
}
export const formatRelativeTime = (ts) => {
  if (!ts) return '—'
  const d = ts?.toDate ? ts.toDate() : new Date(ts)
  const diff = d.getTime() - Date.now()
  const rtf = new Intl.RelativeTimeFormat('en',{numeric:'auto'})
  const secs = Math.round(diff/1000)
  const mins = Math.round(secs/60)
  const hrs  = Math.round(mins/60)
  const days = Math.round(hrs/24)
  if (Math.abs(secs)<60) return rtf.format(secs,'second')
  if (Math.abs(mins)<60) return rtf.format(mins,'minute')
  if (Math.abs(hrs)<24)  return rtf.format(hrs,'hour')
  return rtf.format(days,'day')
}
export const maskAccount = (n) => n ? `•••• ${n.slice(-4)}` : '—'
export const generateAccountNumber = () => `${Date.now().toString().slice(-8)}${Math.floor(Math.random()*100).toString().padStart(2,'0')}`
export const generateTransferId = () => `TXN${Date.now()}${Math.random().toString(36).slice(2,8).toUpperCase()}`
export const capitalize = (s) => s ? s.charAt(0).toUpperCase()+s.slice(1) : ''
