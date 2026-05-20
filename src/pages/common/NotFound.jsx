import { Link } from 'react-router-dom'
import { Home, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { BANK_NAME } from '@/config/constants'

export function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
      <div className="text-center max-w-sm">
        <div className="text-8xl font-bold text-gray-100 mb-4 select-none">404</div>
        <h1 className="text-2xl font-semibold text-gray-900 mb-2">Page not found</h1>
        <p className="text-sm text-gray-500 mb-8">The page you're looking for doesn't exist or has been moved.</p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/"><Button><Home className="h-4 w-4" />Go Home</Button></Link>
          <Button variant="outline" onClick={() => window.history.back()}><ArrowLeft className="h-4 w-4" />Go Back</Button>
        </div>
        <p className="mt-8 text-xs text-gray-300">{BANK_NAME}</p>
      </div>
    </div>
  )
}

export function Unauthorized() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
      <div className="text-center max-w-sm">
        <div className="text-8xl font-bold text-gray-100 mb-4 select-none">403</div>
        <h1 className="text-2xl font-semibold text-gray-900 mb-2">Access Denied</h1>
        <p className="text-sm text-gray-500 mb-8">You don't have permission to access this page.</p>
        <Button variant="outline" onClick={() => window.history.back()}><ArrowLeft className="h-4 w-4" />Go Back</Button>
      </div>
    </div>
  )
}
