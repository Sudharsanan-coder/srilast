import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'sonner'
import { AuthProvider } from '@/context/AuthContext'
import { NotificationProvider } from '@/context/NotificationContext'
import AppRouter from '@/routes/AppRouter'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NotificationProvider>
          <AppRouter />
          <Toaster
            position="top-right"
            richColors
            toastOptions={{
              style: { fontFamily: 'Poppins, sans-serif', fontSize: '14px', borderRadius: '16px' },
              duration: 4000,
            }}
          />
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
