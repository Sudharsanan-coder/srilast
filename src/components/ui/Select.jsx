import { forwardRef } from 'react'
import { cn } from '@/lib/cn'
import { ChevronDown } from 'lucide-react'

export const Select = forwardRef(function Select({ label, error, hint, options=[], placeholder, className, id, ...props }, ref) {
  const sid = id || label?.toLowerCase().replace(/\s+/g,'-')
  return (
    <div className="space-y-1.5">
      {label && <label htmlFor={sid} className="block text-sm font-medium text-gray-700">{label}</label>}
      <div className="relative">
        <select ref={ref} id={sid}
          className={cn('block w-full appearance-none rounded-xl border bg-white px-4 py-2.5 pr-10 text-sm text-gray-900 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent',
            error ? 'border-red-300' : 'border-gray-200 hover:border-gray-300', className)}
          {...props}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400">
          <ChevronDown className="h-4 w-4" />
        </div>
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
      {hint && !error && <p className="text-xs text-gray-400">{hint}</p>}
    </div>
  )
})
