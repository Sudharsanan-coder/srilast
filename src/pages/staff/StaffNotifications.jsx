import { useState, useEffect } from 'react'
import { Bell, CheckCheck, ArrowDownLeft, Info } from 'lucide-react'
import { toast } from 'sonner'
import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { getAllNotifications, markAllRead, markOneRead } from '@/services/notificationService'
import { formatRelativeTime } from '@/utils/formatters'
import { cn } from '@/lib/cn'

export default function StaffNotifications() {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [marking, setMarking] = useState(false)

  const load = async () => { setLoading(true); const all = await getAllNotifications(); setNotifications(all); setLoading(false) }
  useEffect(() => { load() }, [])

  const handleMarkAll = async () => {
    setMarking(true); await markAllRead(); await load()
    toast.success('All notifications marked as read'); setMarking(false)
  }

  const handleMarkOne = async (notifId) => {
    await markOneRead(notifId)
    setNotifications(prev => prev.map(n => n.notifId === notifId ? { ...n, isRead: true } : n))
  }

  const unread = notifications.filter(n => !n.isRead)

  return (
    <div className="max-w-2xl mx-auto space-y-5 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h2 className="text-xl font-semibold text-gray-900">Notifications</h2><p className="text-sm text-gray-500 mt-0.5">{unread.length > 0 ? `${unread.length} unread` : 'All caught up'}</p></div>
        {unread.length > 0 && <Button variant="outline" size="sm" loading={marking} onClick={handleMarkAll}><CheckCheck className="h-4 w-4" />Mark All Read</Button>}
      </div>
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-4">{[1, 2, 3].map(i => (<div key={i} className="flex gap-3"><div className="skeleton h-9 w-9 rounded-xl flex-shrink-0" /><div className="flex-1 space-y-2"><div className="skeleton h-4 w-3/4 rounded" /><div className="skeleton h-3 w-1/2 rounded" /></div></div>))}</div>
          ) : notifications.length === 0 ? (
            <EmptyState icon={<Bell className="h-8 w-8" />} title="No notifications" description="Transfer alerts will appear here." />
          ) : (
            <div className="divide-y divide-gray-50">
              {notifications.map(notif => (
                <div key={notif.notifId} className={cn('flex items-start gap-3 px-5 py-4 transition-colors', !notif.isRead && 'bg-blue-50/50')}>
                  <div className={cn('h-9 w-9 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5', notif.type === 'credit' ? 'bg-emerald-50' : 'bg-amber-50')}>
                    {notif.type === 'credit' ? <ArrowDownLeft className="h-4 w-4 text-emerald-600" /> : <Info className="h-4 w-4 text-amber-600" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={cn('text-sm', !notif.isRead ? 'font-medium text-gray-900' : 'text-gray-600')}>{notif.message}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{formatRelativeTime(notif.createdAt)}</p>
                  </div>
                  {!notif.isRead && (
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="h-2 w-2 rounded-full bg-blue-500" />
                      <button onClick={() => handleMarkOne(notif.notifId)} className="text-xs text-blue-600 hover:text-blue-700 font-medium">Read</button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
