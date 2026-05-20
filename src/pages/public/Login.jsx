import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff, Building2, Lock, Mail, AlertCircle, Users, ShieldCheck } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { loginSchema } from '@/utils/validators'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { BANK_NAME, IFSC_CODE, theme } from '@/config/constants'
import { cn } from '@/lib/cn'

export default function Login() {
  const { loginAsStaff, loginAsCustomer } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [mode, setMode] = useState('staff')
  const [showPwd, setShowPwd] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [serverError, setServerError] = useState('')

  const { register, handleSubmit, formState:{ errors } } = useForm({ resolver: zodResolver(loginSchema) })

  const onSubmit = async (data) => {
    setIsLoading(true); setServerError('')
    const fn = mode === 'staff' ? loginAsStaff : loginAsCustomer
    const result = await fn(data.email, data.password)
    setIsLoading(false)
    if (result.success) {
      const from = location.state?.from?.pathname || (mode==='staff' ? '/staff/dashboard' : '/customer/dashboard')
      navigate(from, { replace:true })
    } else {
      setServerError(result.error)
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left branding */}
      <div className={cn('hidden lg:flex flex-col justify-between w-1/2 p-12 bg-gradient-to-br', theme.grad)}>
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center"><Building2 className="h-6 w-6 text-white"/></div>
          <span className="text-white text-xl font-semibold">{BANK_NAME}</span>
        </div>
        <div>
          <p className="text-white/90 text-3xl font-light leading-relaxed mb-8">"A complete banking platform built for the future of finance."</p>
          <div className="flex gap-8">
            {[['Secure','256-bit encryption'],['Fast','Sub-second transfers'],['Smart','AI-powered insights']].map(([h,d]) => (
              <div key={h}><p className="text-white text-lg font-semibold">{h}</p><p className="text-white/60 text-xs">{d}</p></div>
            ))}
          </div>
        </div>
        <p className="text-white/40 text-xs">{BANK_NAME} · IFSC: {IFSC_CODE}</p>
      </div>

      {/* Right form */}
      <div className="flex-1 flex items-center justify-center p-6 bg-gray-50">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className={cn('h-10 w-10 rounded-xl flex items-center justify-center', theme.primary)}><Building2 className="h-6 w-6 text-white"/></div>
            <span className="text-xl font-semibold text-gray-900">{BANK_NAME}</span>
          </div>

          <div className="bg-white rounded-3xl border border-gray-100 shadow-modal p-8">
            <div className="mb-6">
              <h1 className="text-2xl font-semibold text-gray-900">Welcome back</h1>
              <p className="text-sm text-gray-500 mt-1">Sign in to your account</p>
            </div>

            {/* Mode toggle */}
            <div className="flex gap-2 mb-6 p-1 bg-gray-100 rounded-xl">
              {[['staff','Staff','ShieldCheck'],['customer','Customer','Users']].map(([m,label]) => (
                <button key={m} onClick={() => setMode(m)}
                  className={cn('flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-colors',
                    mode===m ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700')}
                >
                  {m==='staff' ? <ShieldCheck className="h-3.5 w-3.5"/> : <Users className="h-3.5 w-3.5"/>}
                  {label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Input label="Email address" type="email" placeholder={mode==='staff'?'admin@sribank.com':'you@email.com'} leftIcon={<Mail className="h-4 w-4"/>} error={errors.email?.message} autoComplete="email" {...register('email')}/>
              <Input label="Password" type={showPwd?'text':'password'} placeholder="Enter password" leftIcon={<Lock className="h-4 w-4"/>} error={errors.password?.message} autoComplete="current-password"
                rightElement={<button type="button" onClick={() => setShowPwd(!showPwd)} className="p-1 text-gray-400 hover:text-gray-600">{showPwd ? <EyeOff className="h-4 w-4"/> : <Eye className="h-4 w-4"/>}</button>}
                {...register('password')}
              />
              {serverError && (
                <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-100">
                  <AlertCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0"/>
                  <p className="text-sm text-red-600">{serverError}</p>
                </div>
              )}
              <Button type="submit" fullWidth size="lg" loading={isLoading}>{isLoading ? 'Signing in…' : 'Sign In'}</Button>
            </form>

            <div className="mt-6 space-y-2 text-center">
              <Link to="/forgot-password" className="block text-xs text-blue-600 hover:underline">Forgot password?</Link>
              <p className="text-xs text-gray-400">
                New customer?{' '}
                <Link to="/register" className="text-blue-600 hover:underline font-medium">Open an account</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
