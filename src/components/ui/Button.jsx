import { cn } from '@/lib/cn'
import { theme } from '@/config/constants'

const variants = {
  primary:   `${theme.primary} ${theme.hover} text-white shadow-sm`,
  secondary: 'bg-gray-100 hover:bg-gray-200 text-gray-800',
  outline:   'border border-gray-200 bg-white hover:bg-gray-50 text-gray-700',
  ghost:     'bg-transparent hover:bg-gray-100 text-gray-700',
  danger:    'bg-red-500 hover:bg-red-600 text-white shadow-sm',
  success:   'bg-emerald-500 hover:bg-emerald-600 text-white shadow-sm',
}
const sizes = {
  xs:     'h-7 px-2.5 text-xs rounded-lg',
  sm:     'h-8 px-3 text-xs rounded-lg',
  md:     'h-10 px-4 text-sm rounded-xl',
  lg:     'h-12 px-6 text-sm rounded-xl',
  xl:     'h-14 px-8 text-base rounded-2xl',
  icon:   'h-10 w-10 rounded-xl',
  'icon-sm': 'h-8 w-8 rounded-lg',
}

export function Button({ children, variant='primary', size='md', loading, fullWidth, className, disabled, ...props }) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 font-medium transition-all duration-150 select-none active:scale-[0.98]',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
        theme.ring,
        'disabled:opacity-50 disabled:cursor-not-allowed',
        variants[variant], sizes[size],
        fullWidth && 'w-full', className,
      )}
      disabled={disabled||loading} {...props}
    >
      {loading && <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>}
      {children}
    </button>
  )
}
