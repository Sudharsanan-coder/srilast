import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { User, Mail, Phone, MapPin, Save } from 'lucide-react'
import { toast } from 'sonner'
import { Card, CardHeader, CardContent } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { updateCustomerProfile } from '@/services/customerService'
import { useAuth } from '@/context/AuthContext'
import { BANK_NAME } from '@/config/constants'

export default function CustomerProfile() {
  const { customer } = useAuth()
  const [saving, setSaving] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      phone: customer?.phone || '',
      address: customer?.address || '',
      city: customer?.city || '',
      state: customer?.state || '',
      pincode: customer?.pincode || '',
    },
  })

  const onSave = async (data) => {
    setSaving(true)
    try {
      await updateCustomerProfile(customer.uid, data)
      toast.success('Profile updated')
    } catch (err) { toast.error(err.message) }
    finally { setSaving(false) }
  }

  if (!customer) return null

  return (
    <div className="max-w-2xl mx-auto space-y-5 animate-fade-in">
      <div><h2 className="text-xl font-semibold text-gray-900">Profile</h2><p className="text-sm text-gray-500 mt-0.5">Manage your personal information</p></div>

      {/* Account Info */}
      <Card>
        <CardHeader><h3 className="font-semibold text-gray-900">Account Information</h3></CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 mb-6">
            <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center flex-shrink-0">
              <span className="text-2xl font-bold text-white">{customer.fullName?.charAt(0)?.toUpperCase()}</span>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">{customer.fullName}</h3>
              <p className="text-sm text-gray-500">{BANK_NAME} Customer</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[['Full Name', customer.fullName, User], ['Email', customer.email, Mail], ['PAN', customer.pan, User], ['Aadhaar', `••••••••${customer.aadhaarLast4}`, User]].map(([l, v, Icon]) => (
              <div key={l} className="flex items-center gap-3 bg-gray-50 rounded-xl p-3">
                <div className="h-8 w-8 rounded-lg bg-white flex items-center justify-center flex-shrink-0"><Icon className="h-4 w-4 text-gray-400" /></div>
                <div><p className="text-xs text-gray-400">{l}</p><p className="text-sm font-medium text-gray-900">{v || '—'}</p></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Editable Fields */}
      <Card>
        <CardHeader><h3 className="font-semibold text-gray-900">Update Contact Details</h3></CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSave)} className="space-y-4">
            <Input label="Mobile Number" type="tel" placeholder="9876543210" {...register('phone')} />
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">Address</label>
              <textarea rows={3} placeholder="Street address" className="block w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" {...register('address')} />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <Input label="City" placeholder="Mumbai" {...register('city')} />
              <Input label="State" placeholder="Maharashtra" {...register('state')} />
              <Input label="Pincode" placeholder="400001" {...register('pincode')} />
            </div>
            <Button type="submit" loading={saving}><Save className="h-4 w-4" />Save Changes</Button>
          </form>
        </CardContent>
      </Card>

      {/* Nominee */}
      <Card>
        <CardHeader><h3 className="font-semibold text-gray-900">Nominee Details</h3></CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-50 rounded-xl p-3"><p className="text-xs text-gray-400">Nominee Name</p><p className="text-sm font-medium text-gray-900 mt-0.5">{customer.nomineeName || '—'}</p></div>
            <div className="bg-gray-50 rounded-xl p-3"><p className="text-xs text-gray-400">Relationship</p><p className="text-sm font-medium text-gray-900 mt-0.5">{customer.nomineeRelation || '—'}</p></div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
