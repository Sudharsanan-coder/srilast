import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Settings, Plus, Edit2, Trash2, Save, Building } from 'lucide-react'
import { toast } from 'sonner'
import { Card, CardHeader, CardContent } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { EmptyState } from '@/components/ui/EmptyState'
import { getDocs, collection, addDoc, updateDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore'
import { privateDb } from '@/config/firebasePrivate'
import { BANK_ID, BANK_NAME, IFSC_CODE } from '@/config/constants'
import { auditService } from '@/services/auditService'
import { useAuth } from '@/context/AuthContext'
import { toast as t } from 'sonner'

export default function BankSettings() {
  const { staff } = useAuth()
  const [banks, setBanks] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editBank, setEditBank] = useState(null)

  const { register, handleSubmit, reset, setValue, formState: { errors, isSubmitting } } = useForm()

  const load = async () => {
    setLoading(true)
    const snap = await getDocs(collection(privateDb, 'banks_master'))
    setBanks(snap.docs.map(d => ({ id: d.id, ...d.data() })))
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  const openEdit = (bank) => {
    setEditBank(bank)
    setValue('bankName', bank.bankName); setValue('ifscCode', bank.ifscCode)
    setValue('address', bank.address); setValue('city', bank.city); setValue('phone', bank.phone)
    setShowModal(true)
  }

  const openAdd = () => { setEditBank(null); reset(); setShowModal(true) }

  const onSave = async (data) => {
    try {
      if (editBank) {
        await updateDoc(doc(privateDb, 'banks_master', editBank.id), { ...data, updatedAt: serverTimestamp() })
      } else {
        await addDoc(collection(privateDb, 'banks_master'), { ...data, addedBy: BANK_ID, createdAt: serverTimestamp(), updatedAt: serverTimestamp() })
      }
      await auditService.log({ staffId: staff.uid, action: editBank ? 'update_bank_master' : 'add_bank_master', targetId: data.ifscCode, targetType: 'bank' })
      toast.success(`Bank ${editBank ? 'updated' : 'added'}`)
      setShowModal(false); reset(); await load()
    } catch (err) { toast.error(err.message) }
  }

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete ${name}?`)) return
    await deleteDoc(doc(privateDb, 'banks_master', id))
    toast.success('Bank removed'); await load()
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h2 className="text-xl font-semibold text-gray-900">Bank Settings</h2><p className="text-sm text-gray-500 mt-0.5">Manage bank directory and system configuration</p></div>
        <Button size="sm" onClick={openAdd}><Plus className="h-4 w-4" />Add Bank</Button>
      </div>

      <Card>
        <CardHeader><h3 className="font-semibold text-gray-900">This Bank</h3></CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {[['Bank Name', BANK_NAME], ['Bank ID', BANK_ID], ['IFSC Code', IFSC_CODE]].map(([l, v]) => (
              <div key={l} className="bg-gray-50 rounded-xl p-3"><p className="text-xs text-gray-400">{l}</p><p className="text-sm font-mono font-semibold text-gray-900 mt-1">{v}</p></div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-gray-900">Banks Directory</h3>
            <span className="text-xs text-gray-400">{banks.length} banks</span>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? <div className="p-6 space-y-3">{[1,2,3].map(i=><div key={i} className="skeleton h-12 rounded-xl"/>)}</div> :
           banks.length === 0 ? <EmptyState icon={<Building className="h-8 w-8" />} title="No banks added" action={<Button size="sm" onClick={openAdd}><Plus className="h-4 w-4" />Add Bank</Button>} /> : (
            <div className="divide-y divide-gray-50">
              {banks.map(bank => (
                <div key={bank.id} className="flex items-center gap-4 px-6 py-4">
                  <div className="h-9 w-9 rounded-xl bg-gray-50 flex items-center justify-center flex-shrink-0"><Building className="h-4 w-4 text-gray-400" /></div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">{bank.bankName}</p>
                    <p className="text-xs text-gray-400">{bank.ifscCode}{bank.city ? ` · ${bank.city}` : ''}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button size="icon-sm" variant="ghost" onClick={() => openEdit(bank)}><Edit2 className="h-3.5 w-3.5" /></Button>
                    <Button size="icon-sm" variant="ghost" onClick={() => handleDelete(bank.id, bank.bankName)}><Trash2 className="h-3.5 w-3.5 text-red-400" /></Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Modal open={showModal} onClose={() => { setShowModal(false); reset() }} title={editBank ? 'Edit Bank' : 'Add Bank'} size="md">
        <form onSubmit={handleSubmit(onSave)} className="space-y-4">
          <Input label="Bank Name" placeholder="State Bank of India" error={errors.bankName?.message} {...register('bankName', { required: 'Required' })} />
          <Input label="IFSC Code" placeholder="SBIN0001234" error={errors.ifscCode?.message} {...register('ifscCode', { required: 'Required' })} />
          <Input label="Address" placeholder="Branch address" {...register('address')} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="City" placeholder="Mumbai" {...register('city')} />
            <Input label="Phone" placeholder="022-12345678" {...register('phone')} />
          </div>
          <div className="flex gap-3">
            <Button type="button" variant="outline" fullWidth onClick={() => { setShowModal(false); reset() }}>Cancel</Button>
            <Button type="submit" fullWidth loading={isSubmitting}><Save className="h-4 w-4" />Save</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
