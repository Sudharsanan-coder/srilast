import { useState, useEffect } from 'react'
import { Shield, Upload, X, FileText, CheckCircle, Clock, AlertCircle } from 'lucide-react'
import { toast } from 'sonner'
import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge, getStatusBadge } from '@/components/ui/Badge'
import { getCustomerKYC, submitKYC } from '@/services/kycService'
import { useAuth } from '@/context/AuthContext'
import { formatDateTime } from '@/utils/formatters'
import { cn } from '@/lib/cn'

export default function CustomerKYC() {
  const { customer } = useAuth()
  const [kyc, setKyc] = useState(null)
  const [loading, setLoading] = useState(true)
  const [files, setFiles] = useState([])
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (customer?.uid) getCustomerKYC(customer.uid).then(setKyc).finally(() => setLoading(false))
  }, [customer?.uid])

  const handleSubmit = async () => {
    if (files.length === 0) { toast.error('Please upload at least one document'); return }
    setSubmitting(true)
    try {
      await submitKYC(customer.uid, files)
      toast.success('KYC documents submitted successfully')
      const updated = await getCustomerKYC(customer.uid)
      setKyc(updated); setFiles([])
    } catch (err) { toast.error(err.message || 'Submission failed') }
    finally { setSubmitting(false) }
  }

  const statusIcons = { approved: <CheckCircle className="h-6 w-6 text-emerald-500" />, rejected: <AlertCircle className="h-6 w-6 text-red-500" />, pending: <Clock className="h-6 w-6 text-amber-500" />, under_review: <Clock className="h-6 w-6 text-blue-500" /> }

  if (loading) return <div className="skeleton h-48 rounded-2xl" />

  return (
    <div className="max-w-2xl mx-auto space-y-5 animate-fade-in">
      <div><h2 className="text-xl font-semibold text-gray-900">KYC Status</h2><p className="text-sm text-gray-500 mt-0.5">Know Your Customer verification</p></div>

      {kyc ? (
        <Card>
          <CardContent>
            <div className="flex items-center gap-4 mb-6">
              {statusIcons[kyc.status]}
              <div>
                <h3 className="font-semibold text-gray-900">KYC {kyc.status === 'approved' ? 'Verified' : kyc.status === 'rejected' ? 'Rejected' : 'Under Review'}</h3>
                <p className="text-xs text-gray-400 mt-0.5">Submitted: {formatDateTime(kyc.submittedAt)}</p>
              </div>
              <Badge variant={getStatusBadge(kyc.status).variant} className="ml-auto">{getStatusBadge(kyc.status).label}</Badge>
            </div>
            {kyc.adminNote && <div className="p-3 bg-gray-50 rounded-xl mb-4"><p className="text-xs text-gray-400">Admin Note</p><p className="text-sm text-gray-700 mt-0.5">{kyc.adminNote}</p></div>}
            {kyc.documents?.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Uploaded Documents</p>
                {kyc.documents.map((d, i) => (
                  <a key={i} href={d.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 p-2.5 rounded-xl border border-gray-100 hover:bg-gray-50 text-sm text-blue-600"><FileText className="h-4 w-4" />{d.name}</a>
                ))}
              </div>
            )}
            {kyc.status === 'rejected' && (
              <div className="mt-4 pt-4 border-t border-gray-100">
                <p className="text-sm font-medium text-gray-700 mb-3">Re-submit Documents</p>
                <UploadArea files={files} setFiles={setFiles} />
                <Button fullWidth loading={submitting} onClick={handleSubmit} className="mt-3">Re-submit KYC</Button>
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent>
            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 rounded-xl bg-blue-50 flex items-center justify-center"><Shield className="h-5 w-5 text-blue-600" /></div>
              <div><h3 className="font-semibold text-gray-900">Submit KYC Documents</h3><p className="text-xs text-gray-500">Upload Aadhaar, PAN, and address proof</p></div>
            </div>
            <UploadArea files={files} setFiles={setFiles} />
            <Button fullWidth loading={submitting} onClick={handleSubmit} className="mt-4">Submit KYC Documents</Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function UploadArea({ files, setFiles }) {
  return (
    <div className="space-y-3">
      <label className="flex flex-col items-center gap-2 p-5 border-2 border-dashed border-gray-200 rounded-xl cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors">
        <Upload className="h-6 w-6 text-gray-300" />
        <span className="text-sm text-gray-500">Click to upload (PDF, JPG, PNG)</span>
        <input type="file" multiple accept=".pdf,.jpg,.jpeg,.png" onChange={e => setFiles(prev => [...prev, ...Array.from(e.target.files || [])].slice(0, 5))} className="hidden" />
      </label>
      {files.map((f, i) => (
        <div key={i} className="flex items-center gap-2 p-2.5 bg-gray-50 rounded-xl">
          <FileText className="h-4 w-4 text-gray-400 flex-shrink-0" />
          <span className="text-xs text-gray-700 flex-1 truncate">{f.name}</span>
          <button type="button" onClick={() => setFiles(prev => prev.filter((_, idx) => idx !== i))} className="text-gray-400 hover:text-red-500"><X className="h-4 w-4" /></button>
        </div>
      ))}
    </div>
  )
}
