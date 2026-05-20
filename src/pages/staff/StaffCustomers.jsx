import { useState, useEffect } from 'react'
import { Users, Search, Mail, Phone } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Badge, getStatusBadge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { TableSkeleton } from '@/components/ui/Skeleton'
import { getAllCustomers } from '@/services/customerService'
import { formatDate } from '@/utils/formatters'

export default function StaffCustomers() {
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => { getAllCustomers().then(setCustomers).finally(() => setLoading(false)) }, [])

  const filtered = customers.filter(c => {
    const q = search.toLowerCase()
    return !q || c.fullName?.toLowerCase().includes(q) || c.email?.toLowerCase().includes(q) || c.phone?.includes(q) || c.pan?.toLowerCase().includes(q)
  })

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">Customer Management</h2>
        <p className="text-sm text-gray-500 mt-0.5">{customers.length} registered customers</p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <input type="text" placeholder="Search by name, email, phone, PAN…" value={search} onChange={e => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
      </div>

      <Card>
        {loading ? <div className="p-6"><TableSkeleton rows={6} cols={5} /></div> :
         filtered.length === 0 ? <EmptyState icon={<Users className="h-8 w-8" />} title="No customers found" description="Customers appear after account applications are approved." /> : (
          <>
            <div className="hidden md:grid grid-cols-5 gap-4 px-6 py-3 border-b border-gray-50 text-xs font-semibold text-gray-400 uppercase tracking-wider">
              <span className="col-span-2">Customer</span><span>Contact</span><span>KYC</span><span>Joined</span>
            </div>
            <div className="divide-y divide-gray-50">
              {filtered.map(c => (
                <div key={c.customerId} className="grid grid-cols-1 md:grid-cols-5 gap-2 md:gap-4 items-center px-6 py-4">
                  <div className="col-span-2 flex items-center gap-3">
                    <div className="h-9 w-9 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center flex-shrink-0">
                      <span className="text-sm font-semibold text-white">{c.fullName?.charAt(0)?.toUpperCase()}</span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{c.fullName}</p>
                      <p className="text-xs font-mono text-gray-400">{c.pan}</p>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 text-xs text-gray-600"><Mail className="h-3 w-3 text-gray-400" /><span className="truncate">{c.email}</span></div>
                    <div className="flex items-center gap-1.5 text-xs text-gray-400 mt-0.5"><Phone className="h-3 w-3" />{c.phone}</div>
                  </div>
                  <div><Badge variant={getStatusBadge(c.status).variant} dot>{getStatusBadge(c.status).label}</Badge></div>
                  <div className="text-sm text-gray-500">{formatDate(c.createdAt)}</div>
                </div>
              ))}
            </div>
          </>
        )}
      </Card>
    </div>
  )
}
