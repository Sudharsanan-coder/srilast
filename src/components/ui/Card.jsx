import { cn } from '@/lib/cn'
export function Card({ children, className, hover, ...props }) {
  return <div className={cn('bg-white rounded-2xl border border-gray-100 shadow-card', hover&&'transition-shadow hover:shadow-card-md cursor-pointer', className)} {...props}>{children}</div>
}
export function CardHeader({ children, className, ...props }) {
  return <div className={cn('px-6 py-5 border-b border-gray-50', className)} {...props}>{children}</div>
}
export function CardContent({ children, className, ...props }) {
  return <div className={cn('px-6 py-5', className)} {...props}>{children}</div>
}
