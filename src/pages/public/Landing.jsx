import { Link } from 'react-router-dom'
import { Building2, Shield, Zap, Globe, ArrowRight, CheckCircle } from 'lucide-react'
import { BANK_NAME, IFSC_CODE, theme } from '@/config/constants'
import { cn } from '@/lib/cn'

const features = [
  { icon: Shield,  title: 'Bank-Grade Security',   desc: 'Multi-layer encryption, 2FA, and real-time fraud detection.' },
  { icon: Zap,     title: 'Instant Transfers',      desc: 'IMPS and NEFT transfers processed in seconds.' },
  { icon: Globe,   title: 'Interbank Network',      desc: 'Transfer money across banks through our distributed hub.' },
]

export default function Landing() {
  return (
    <div className="min-h-screen bg-white font-poppins">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 md:px-12 py-5 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className={cn('h-9 w-9 rounded-xl flex items-center justify-center', theme.primary)}>
            <Building2 className="h-5 w-5 text-white"/>
          </div>
          <span className="text-lg font-semibold text-gray-900">{BANK_NAME}</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login" className="text-sm font-medium text-gray-600 hover:text-gray-900 px-4 py-2">Sign In</Link>
          <Link to="/register" className={cn('text-sm font-medium text-white px-4 py-2 rounded-xl transition-colors', theme.primary, theme.hover)}>Open Account</Link>
        </div>
      </nav>

      {/* Hero */}
      <div className="max-w-5xl mx-auto px-6 py-20 text-center">
        <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 rounded-full px-4 py-1.5 text-xs font-semibold mb-6">
          <span className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-pulse"/>
          Distributed Banking Platform
        </div>
        <h1 className="text-4xl md:text-6xl font-bold text-gray-900 leading-tight mb-6">
          Banking that works<br/>at the speed of now
        </h1>
        <p className="text-lg text-gray-500 max-w-xl mx-auto mb-10">
          {BANK_NAME} offers modern banking with instant transfers, portfolio management, and seamless loan services — all in one place.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/register" className={cn('inline-flex items-center gap-2 px-8 py-4 rounded-2xl text-white font-semibold text-sm', theme.primary, theme.hover)}>
            Open an Account <ArrowRight className="h-4 w-4"/>
          </Link>
          <Link to="/login" className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl border border-gray-200 text-gray-700 font-semibold text-sm hover:bg-gray-50">
            Sign in as Staff
          </Link>
        </div>
      </div>

      {/* Features */}
      <div className="max-w-5xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {features.map(f => (
            <div key={f.title} className="p-6 rounded-2xl border border-gray-100 bg-white hover:shadow-card-md transition-shadow">
              <div className={cn('h-10 w-10 rounded-xl flex items-center justify-center mb-4', theme.light)}>
                <f.icon className={cn('h-5 w-5', theme.text)}/>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">{f.title}</h3>
              <p className="text-sm text-gray-500">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className={cn('mx-6 md:mx-auto max-w-5xl rounded-3xl p-12 text-center mb-16 bg-gradient-to-br', theme.grad)}>
        <h2 className="text-2xl font-bold text-white mb-3">Ready to get started?</h2>
        <p className="text-white/70 text-sm mb-6">Join {BANK_NAME} and experience banking built for the modern age.</p>
        <Link to="/register" className="inline-flex items-center gap-2 bg-white px-6 py-3 rounded-xl font-semibold text-sm hover:bg-gray-50 transition-colors" style={{color:'inherit'}}>
          <span className={theme.text}>Open Account Free</span>
        </Link>
      </div>

      {/* Footer */}
      <footer className="text-center py-8 text-xs text-gray-400 border-t border-gray-100">
        {BANK_NAME} · IFSC: {IFSC_CODE} · Banking Management System v2.0
      </footer>
    </div>
  )
}
