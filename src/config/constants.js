export const BANK_ID   = import.meta.env.VITE_BANK_ID
export const BANK_NAME = import.meta.env.VITE_BANK_NAME
export const IFSC_CODE = import.meta.env.VITE_IFSC_CODE
export const BANK_COLOR= import.meta.env.VITE_BANK_COLOR || 'blue'
export const HUB_BANK_EMAIL    = import.meta.env.VITE_HUB_BANK_EMAIL
export const HUB_BANK_PASSWORD = import.meta.env.VITE_HUB_BANK_PASSWORD
export const EMAIL_SERVER_URL  = import.meta.env.VITE_EMAIL_SERVER_URL || 'http://localhost:3001'

export const ROLES = { ADMIN:'admin', MANAGER:'manager', TELLER:'teller', CUSTOMER:'customer' }
export const TX_STATUS = { PENDING:'pending', COMPLETED:'completed', FAILED:'failed' }
export const TX_DIR    = { CREDIT:'credit', DEBIT:'debit' }
export const LOAN_STATUS = { PENDING:'pending', APPROVED:'approved', REJECTED:'rejected', DISBURSED:'disbursed', CLOSED:'closed', OVERDUE:'overdue' }
export const KYC_STATUS  = { PENDING:'pending', UNDER_REVIEW:'under_review', APPROVED:'approved', REJECTED:'rejected' }
export const APP_STATUS  = { PENDING:'pending', APPROVED:'approved', HOLD:'hold', REJECTED:'rejected' }

const THEMES = {
  blue:    { primary:'bg-blue-600',    hover:'hover:bg-blue-700',    text:'text-blue-600',    light:'bg-blue-50',    border:'border-blue-200',    grad:'from-blue-600 to-blue-700',    ring:'focus:ring-blue-500',    sidebar:'bg-blue-700'    },
  purple:  { primary:'bg-purple-600',  hover:'hover:bg-purple-700',  text:'text-purple-600',  light:'bg-purple-50',  border:'border-purple-200',  grad:'from-purple-600 to-purple-700',ring:'focus:ring-purple-500',  sidebar:'bg-purple-700'  },
  emerald: { primary:'bg-emerald-600', hover:'hover:bg-emerald-700', text:'text-emerald-600', light:'bg-emerald-50', border:'border-emerald-200', grad:'from-emerald-600 to-emerald-700',ring:'focus:ring-emerald-500',sidebar:'bg-emerald-700' },
}
export const theme = THEMES[BANK_COLOR] || THEMES.blue
