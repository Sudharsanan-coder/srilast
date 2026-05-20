import { cn } from '@/lib/cn'
const V = {
  success: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  warning: 'bg-amber-50 text-amber-700 border border-amber-200',
  danger:  'bg-red-50 text-red-700 border border-red-200',
  info:    'bg-blue-50 text-blue-700 border border-blue-200',
  neutral: 'bg-gray-100 text-gray-700 border border-gray-200',
  purple:  'bg-purple-50 text-purple-700 border border-purple-200',
}
const D = { success:'bg-emerald-500', warning:'bg-amber-500', danger:'bg-red-500', info:'bg-blue-500', neutral:'bg-gray-400', purple:'bg-purple-500' }

export function Badge({ children, variant='neutral', dot=false, className }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium', V[variant], className)}>
      {dot && <span className={cn('h-1.5 w-1.5 rounded-full', D[variant])} />}
      {children}
    </span>
  )
}

export function getStatusBadge(status) {
  const map = {
    active:'success', frozen:'info', inactive:'neutral',
    completed:'success', pending:'warning', failed:'danger',
    credit:'success', debit:'danger',
    savings:'info', current:'purple',
    teller:'neutral', manager:'info', admin:'purple',
    imps:'info', neft:'purple', internal:'neutral',
    approved:'success', rejected:'danger', hold:'warning',
    disbursed:'success', closed:'neutral', overdue:'danger',
    under_review:'warning', kyc_approved:'success', kyc_rejected:'danger',
    customer:'info',
  }
  const v = map[status?.toLowerCase()] || 'neutral'
  const labels = {
    under_review:'Under Review', kyc_approved:'KYC Approved', kyc_rejected:'KYC Rejected',
    disbursed:'Disbursed', overdue:'Overdue',
  }
  return { variant:v, label: labels[status?.toLowerCase()] || (status?.charAt(0)?.toUpperCase()+status?.slice(1)) || '—' }
}
