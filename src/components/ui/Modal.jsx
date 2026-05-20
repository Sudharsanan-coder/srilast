import { useEffect } from 'react'
import { X } from 'lucide-react'
import { cn } from '@/lib/cn'
const sizes = { sm:'max-w-sm', md:'max-w-md', lg:'max-w-lg', xl:'max-w-xl', '2xl':'max-w-2xl', '3xl':'max-w-3xl' }

export function Modal({ open, onClose, title, children, size='md', className }) {
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; return () => { document.body.style.overflow = '' } }, [open])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/20 backdrop-blur-sm animate-fade-in"/>
      <div className={cn('relative w-full bg-white rounded-3xl shadow-modal animate-slide-up border border-gray-100', sizes[size], className)} onClick={e => e.stopPropagation()}>
        {title && (
          <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-gray-50">
            <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
            <button onClick={onClose} className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"><X className="h-5 w-5"/></button>
          </div>
        )}
        <div className="p-6 max-h-[80vh] overflow-y-auto">{children}</div>
      </div>
    </div>
  )
}
