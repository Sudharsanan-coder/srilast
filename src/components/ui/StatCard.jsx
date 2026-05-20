import { cn } from '@/lib/cn'
import { TrendingUp, TrendingDown } from 'lucide-react'
export function StatCard({ title, value, icon, iconBg, iconColor, change, changePositive, loading, subtitle }) {
  if (loading) return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-6">
      <div className="skeleton h-10 w-10 rounded-xl mb-4"/>
      <div className="skeleton h-4 w-24 rounded mb-2"/>
      <div className="skeleton h-7 w-32 rounded"/>
    </div>
  )
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-6 hover:shadow-card-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className={cn('p-2.5 rounded-xl', iconBg||'bg-gray-100')}>
          <span className={cn('h-5 w-5 flex items-center justify-center', iconColor||'text-gray-600')}>{icon}</span>
        </div>
        {change && <div className={cn('flex items-center gap-1 text-xs font-medium', changePositive?'text-emerald-600':'text-red-500')}>
          {changePositive ? <TrendingUp className="h-3 w-3"/> : <TrendingDown className="h-3 w-3"/>}{change}
        </div>}
      </div>
      <div className="mt-4">
        <p className="text-sm text-gray-500 font-medium">{title}</p>
        <p className="text-2xl font-semibold text-gray-900 mt-1">{value}</p>
        {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
      </div>
    </div>
  )
}
