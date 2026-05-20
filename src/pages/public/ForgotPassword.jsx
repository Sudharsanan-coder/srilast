import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Mail, CheckCircle, ArrowLeft } from 'lucide-react'
import { resetPassword } from '@/services/authService'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { BANK_NAME } from '@/config/constants'
import { toast } from 'sonner'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await resetPassword(email)
      setSent(true)
      toast.success('Reset email sent!')
    } catch (err) {
      toast.error(err.message || 'Failed to send reset email')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <Card>
          <CardContent>
            {sent ? (
              <div className="text-center py-6">
                <div className="h-14 w-14 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="h-8 w-8 text-emerald-500"/>
                </div>
                <h2 className="text-lg font-semibold text-gray-900">Check your email</h2>
                <p className="text-sm text-gray-500 mt-2 mb-6">We sent a password reset link to {email}</p>
                <Link to="/login"><Button variant="outline" fullWidth><ArrowLeft className="h-4 w-4"/>Back to Login</Button></Link>
              </div>
            ) : (
              <>
                <div className="mb-6">
                  <h1 className="text-xl font-semibold text-gray-900">Reset Password</h1>
                  <p className="text-sm text-gray-500 mt-1">Enter your email and we'll send you a reset link.</p>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <Input label="Email address" type="email" value={email} onChange={e => setEmail(e.target.value)} leftIcon={<Mail className="h-4 w-4"/>} placeholder="your@email.com"/>
                  <Button type="submit" fullWidth loading={loading}>Send Reset Link</Button>
                  <Link to="/login" className="flex items-center justify-center gap-2 text-sm text-gray-500 hover:text-gray-700">
                    <ArrowLeft className="h-4 w-4"/>Back to Login
                  </Link>
                </form>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
