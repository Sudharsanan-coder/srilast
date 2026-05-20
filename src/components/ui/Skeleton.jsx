import { cn } from '@/lib/cn'
export function Skeleton({ className }) { return <div className={cn('skeleton rounded-lg', className)}/> }
export function TableSkeleton({ rows=5, cols=4 }) {
  return <div className="space-y-3">{Array.from({length:rows}).map((_,i) => (
    <div key={i} className="flex items-center gap-4">{Array.from({length:cols}).map((_,j) => <Skeleton key={j} className={`h-4 ${j===0?'w-32':'flex-1'}`}/>)}</div>
  ))}</div>
}
