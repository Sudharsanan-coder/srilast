import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { CheckCircle, Upload, X, FileText, Building2, ArrowLeft } from 'lucide-react'
import { toast } from 'sonner'
import { createUserWithEmailAndPassword } from 'firebase/auth'
import { privateAuth } from '@/config/firebasePrivate'
import { submitApplication } from '@/services/customerService'
import { staffRegistrationSchema } from '@/utils/validators'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { BANK_NAME, IFSC_CODE, theme } from '@/config/constants'
import { cn } from '@/lib/cn'

const STEPS = ['Personal Details','Address & Nominee','Account & Documents']

export default function Register() {
  const [step, setStep] = useState(0)
  const [files, setFiles] = useState([])
  const [submitted, setSubmitted] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [appId, setAppId] = useState('')

  const { register, handleSubmit, trigger, getValues, formState:{ errors } } = useForm({
    resolver: zodResolver(staffRegistrationSchema),
    defaultValues: { accountType:'savings', initialDeposit:'1000' },
  })

  const goNext = async () => {
    const fieldMap = {
      0: ['fullName','email','phone','pan','aadhaarLast4','dob'],
      1: ['address','city','state','pincode','nomineeName','nomineeRelation'],
    }
    const valid = await trigger(fieldMap[step])
    if (valid) setStep(s => s+1)
  }

  const handleFile = (e) => {
    const newFiles = Array.from(e.target.files||[]).slice(0, 5-files.length)
    setFiles(prev => [...prev, ...newFiles].slice(0,5))
  }

  const onSubmit = async (data) => {
    setIsLoading(true)
    try {
      // Create Firebase Auth account
      const cred = await createUserWithEmailAndPassword(privateAuth, data.email, 'Temp@'+Date.now())
      await submitApplication(data, files, cred.user.uid)
      setAppId(cred.user.uid)
      setSubmitted(true)
      toast.success('Application submitted successfully!')
    } catch (err) {
      toast.error(err.message || 'Submission failed. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <Card className="max-w-lg w-full">
          <CardContent>
            <div className="text-center py-8">
              <div className="h-16 w-16 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="h-9 w-9 text-emerald-500"/>
              </div>
              <h2 className="text-xl font-semibold text-gray-900">Application Submitted!</h2>
              <p className="text-sm text-gray-500 mt-2 mb-4">Your account application has been received. Our team will review it within 3-5 business days and notify you by email.</p>
              <div className="bg-gray-50 rounded-xl p-4 text-left mb-6 space-y-2">
                <div className="flex justify-between"><span className="text-xs text-gray-400">Applicant</span><span className="text-xs font-semibold text-gray-900">{getValues('fullName')}</span></div>
                <div className="flex justify-between"><span className="text-xs text-gray-400">Reference</span><span className="text-xs font-mono font-semibold text-gray-900">{appId.slice(0,16)}…</span></div>
                <div className="flex justify-between"><span className="text-xs text-gray-400">Status</span><span className="text-xs font-semibold text-amber-600">Pending Review</span></div>
              </div>
              <Link to="/login"><Button fullWidth variant="outline"><ArrowLeft className="h-4 w-4"/>Back to Login</Button></Link>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <div className={cn('h-10 w-10 rounded-xl flex items-center justify-center', theme.primary)}>
            <Building2 className="h-6 w-6 text-white"/>
          </div>
          <div>
            <h1 className="text-lg font-semibold text-gray-900">{BANK_NAME}</h1>
            <p className="text-xs text-gray-400">Open a New Account · IFSC: {IFSC_CODE}</p>
          </div>
        </div>

        {/* Steps */}
        <div className="flex items-center gap-3 mb-6">
          {STEPS.map((s,i) => (
            <div key={s} className="flex items-center gap-2">
              <div className={cn('h-7 w-7 rounded-full flex items-center justify-center text-xs font-semibold transition-colors',
                i < step ? 'bg-emerald-500 text-white' : i === step ? `${theme.primary} text-white` : 'bg-gray-200 text-gray-400')}>
                {i < step ? '✓' : i+1}
              </div>
              <span className={cn('text-xs font-medium hidden sm:block', i<=step?'text-gray-800':'text-gray-400')}>{s}</span>
              {i<STEPS.length-1 && <div className="w-4 h-px bg-gray-200 mx-1"/>}
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          <Card>
            <CardContent className="space-y-4">
              {step === 0 && (<>
                <h3 className="font-semibold text-gray-900">Personal Details</h3>
                <Input label="Full Name" placeholder="Arjun Sharma" error={errors.fullName?.message} {...register('fullName')}/>
                <div className="grid grid-cols-2 gap-4">
                  <Input label="Email" type="email" placeholder="arjun@example.com" error={errors.email?.message} {...register('email')}/>
                  <Input label="Mobile" placeholder="9876543210" error={errors.phone?.message} {...register('phone')}/>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Input label="PAN Number" placeholder="ABCDE1234F" error={errors.pan?.message} {...register('pan')}/>
                  <Input label="Aadhaar Last 4" placeholder="1234" maxLength={4} error={errors.aadhaarLast4?.message} {...register('aadhaarLast4')}/>
                </div>
                <Input label="Date of Birth" type="date" error={errors.dob?.message} {...register('dob')}/>
                <Button type="button" fullWidth onClick={goNext}>Continue</Button>
              </>)}

              {step === 1 && (<>
                <h3 className="font-semibold text-gray-900">Address & Nominee Details</h3>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-gray-700">Full Address</label>
                  <textarea rows={3} placeholder="House No, Street, Locality" className="block w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" {...register('address')}/>
                  {errors.address && <p className="text-xs text-red-500">{errors.address.message}</p>}
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <Input label="City" placeholder="Mumbai" error={errors.city?.message} {...register('city')}/>
                  <Input label="State" placeholder="Maharashtra" error={errors.state?.message} {...register('state')}/>
                  <Input label="Pincode" placeholder="400001" error={errors.pincode?.message} {...register('pincode')}/>
                </div>
                <div className="border-t border-gray-100 pt-4">
                  <h4 className="text-sm font-semibold text-gray-700 mb-3">Nominee Details</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <Input label="Nominee Name" placeholder="Priya Sharma" error={errors.nomineeName?.message} {...register('nomineeName')}/>
                    <Input label="Relationship" placeholder="Spouse / Parent" error={errors.nomineeRelation?.message} {...register('nomineeRelation')}/>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Button type="button" variant="outline" onClick={() => setStep(0)}>Back</Button>
                  <Button type="button" fullWidth onClick={goNext}>Continue</Button>
                </div>
              </>)}

              {step === 2 && (<>
                <h3 className="font-semibold text-gray-900">Account & Documents</h3>
                <Select label="Account Type" options={[{value:'savings',label:'Savings Account'},{value:'current',label:'Current Account'}]} error={errors.accountType?.message} {...register('accountType')}/>
                <Input label="Initial Deposit (₹)" type="number" min="1000" step="100" placeholder="1000" hint="Minimum ₹1,000 required" error={errors.initialDeposit?.message} {...register('initialDeposit')}/>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">Upload Documents</label>
                  <p className="text-xs text-gray-400">Required: Aadhaar, PAN card, Address proof, Photo (max 5 files)</p>
                  <label className="flex flex-col items-center gap-3 p-6 border-2 border-dashed border-gray-200 rounded-xl cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors">
                    <Upload className="h-7 w-7 text-gray-300"/>
                    <span className="text-sm text-gray-500">Click to upload (PDF, JPG, PNG)</span>
                    <input type="file" multiple accept=".pdf,.jpg,.jpeg,.png" onChange={handleFile} className="hidden"/>
                  </label>
                  {files.length > 0 && (
                    <div className="space-y-1.5 mt-2">
                      {files.map((f,i) => (
                        <div key={i} className="flex items-center gap-2 p-2.5 bg-gray-50 rounded-xl">
                          <FileText className="h-4 w-4 text-gray-400 flex-shrink-0"/>
                          <span className="text-xs text-gray-700 flex-1 truncate">{f.name}</span>
                          <button type="button" onClick={() => setFiles(prev => prev.filter((_,idx) => idx!==i))} className="text-gray-400 hover:text-red-500"><X className="h-4 w-4"/></button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex gap-3">
                  <Button type="button" variant="outline" onClick={() => setStep(1)}>Back</Button>
                  <Button type="submit" fullWidth loading={isLoading}>{isLoading?'Submitting…':'Submit Application'}</Button>
                </div>
              </>)}
            </CardContent>
          </Card>
        </form>
        <p className="text-center text-xs text-gray-400 mt-4">
          Already have an account? <Link to="/login" className="text-blue-600 hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  )
}
