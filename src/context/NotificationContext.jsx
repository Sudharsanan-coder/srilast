import { createContext, useContext, useState, useEffect, useRef } from 'react'
import { toast } from 'sonner'
import { useAuth } from './AuthContext'
import { listenUnread } from '@/services/notificationService'
import { hubService } from '@/services/hubService'
import { processIncomingTransfer, updateOutgoingTxnStatus } from '@/services/transactionService'
import { formatCurrency } from '@/utils/formatters'

const NotificationContext = createContext(null)

export function NotificationProvider({ children }) {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState([])
  const unsubNotif = useRef(null)
  const unsubHub   = useRef(null)

  const unreadCount = notifications.filter(n => !n.isRead).length

  useEffect(() => {
    if (!user) {
      unsubNotif.current?.(); unsubHub.current?.()
      unsubNotif.current = null; unsubHub.current = null
      setNotifications([])
      return
    }

    unsubNotif.current = listenUnread(setNotifications)

    unsubHub.current = hubService.listenIncoming(async transfer => {
      try {
        const processed = await processIncomingTransfer(transfer)
        if (processed) {
          await hubService.updateStatus(transfer.transferId, 'completed')
          toast.success(`Received ${formatCurrency(transfer.amount)} from ${transfer.fromBankId} via ${transfer.mode?.toUpperCase()}`, { duration:6000 })
        }
      } catch(err) {
        try { await hubService.updateStatus(transfer.transferId, 'failed', err.message) } catch {}
      }
    })

    return () => { unsubNotif.current?.(); unsubHub.current?.() }
  }, [user])

  return <NotificationContext.Provider value={{ notifications, unreadCount }}>{children}</NotificationContext.Provider>
}

export const useNotifications = () => {
  const ctx = useContext(NotificationContext)
  if (!ctx) throw new Error('useNotifications must be inside NotificationProvider')
  return ctx
}
