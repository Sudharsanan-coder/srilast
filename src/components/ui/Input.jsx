import { forwardRef } from 'react'
import { cn } from '@/lib/cn'

export const Input = forwardRef(function Input({ label, error, hint, leftIcon, rightElement, className, id, ...props }, ref) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g,'-')
  return (
    <div className="space-y-1.5">
      {label && <label htmlFor={inputId} className="block text-sm font-medium text-gray-700">{label}</label>}
      <div className="relative">
        {leftIcon && <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">{leftIcon}</div>}
        <input ref={ref} id={inputId}
          className={cn('block w-full rounded-xl border bg-white px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent',
            error ? 'border-red-300' : 'border-gray-200 hover:border-gray-300',
            leftIcon && 'pl-10', rightElement && 'pr-12', className)}
          {...props}
        />
        {rightElement && <div className="absolute inset-y-0 right-0 flex items-center pr-3">{rightElement}</div>}
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
      {hint && !error && <p className="text-xs text-gray-400">{hint}</p>}
    </div>
  )
})
