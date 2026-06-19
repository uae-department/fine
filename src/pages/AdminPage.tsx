import { useState, useEffect } from 'react'
import { Shield, Eye, EyeOff, CreditCard, Users, DollarSign, Clock, Search, LogOut, Building2, ChevronDown, ChevronUp, RefreshCw } from 'lucide-react'
import { getPayments, validateAdminPassword, type PaymentRecord } from '@/lib/storage'
import { format } from 'date-fns'
import { cn } from '@/lib/utils'

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [password, setPassword] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [payments, setPayments] = useState<PaymentRecord[]>([])
  const [search, setSearch] = useState('')
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [showCardDetails, setShowCardDetails] = useState<Set<string>>(new Set())

  useEffect(() => {
    if (isAuthenticated) {
      setPayments(getPayments())
    }
  }, [isAuthenticated])

  const handleLogin = () => {
    if (validateAdminPassword(password)) {
      setIsAuthenticated(true)
      setPasswordError('')
    } else {
      setPasswordError('Invalid admin password. Please try again.')
    }
  }

  const handleRefresh = () => {
    setPayments(getPayments())
  }

  const handleLogout = () => {
    setIsAuthenticated(false)
    setPassword('')
    setPayments([])
  }

  const toggleCardVisibility = (id: string) => {
    setShowCardDetails(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const filteredPayments = payments.filter(p =>
    p.fullName.toLowerCase().includes(search.toLowerCase()) ||
    p.emiratesId.includes(search) ||
    p.email.toLowerCase().includes(search.toLowerCase()) ||
    p.challanNumber.toLowerCase().includes(search.toLowerCase()) ||
    p.phone.includes(search)
  )

  const totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0)

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-800 to-emerald-950 flex items-center justify-center px-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-white/10 rounded-2xl mb-4 backdrop-blur-sm">
              <Shield className="w-10 h-10 text-emerald-400" />
            </div>
            <h1 className="text-2xl font-bold text-white">Admin Portal</h1>
            <p className="text-emerald-300 text-sm mt-1">Federal Customs Authority — Restricted Access</p>
          </div>

          <div className="bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 p-6 shadow-2xl">
            <h2 className="text-white font-semibold mb-4 text-sm uppercase tracking-widest text-center">Authorized Personnel Only</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-emerald-200 text-sm font-medium mb-2">Admin Password</label>
                <div className="relative">
                  <input
                    data-testid="input-admin-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleLogin()}
                    placeholder="Enter admin password"
                    className="w-full bg-white/10 border border-white/20 text-white placeholder-white/30 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent"
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white/80">
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {passwordError && <p className="text-red-400 text-xs mt-2">{passwordError}</p>}
              </div>

              <button
                data-testid="button-admin-login"
                onClick={handleLogin}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-3 rounded-xl transition-all shadow-md"
              >
                Access Admin Panel
              </button>
            </div>

            <p className="text-center text-white/30 text-xs mt-4">Default: admin@customs2024</p>
          </div>

          <p className="text-center text-white/30 text-xs mt-6">
            Unauthorized access is prohibited and will be reported to authorities.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="uae-gradient shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-white/10 rounded-lg p-2">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-white font-bold">Admin Dashboard</h1>
              <p className="text-emerald-100 text-xs">Federal Customs Authority — Payment Records</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button data-testid="button-refresh" onClick={handleRefresh} className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-3 py-2 rounded-lg text-sm transition-all">
              <RefreshCw className="w-4 h-4" />
              Refresh
            </button>
            <button data-testid="button-logout" onClick={handleLogout} className="flex items-center gap-2 bg-red-500/20 hover:bg-red-500/30 text-white px-3 py-2 rounded-lg text-sm transition-all">
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="bg-emerald-50 p-2.5 rounded-xl">
                <Users className="w-5 h-5 text-emerald-700" />
              </div>
              <div>
                <p className="text-gray-400 text-xs font-medium uppercase">Total Transactions</p>
                <p data-testid="stat-total-transactions" className="text-2xl font-bold text-gray-800">{payments.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="bg-amber-50 p-2.5 rounded-xl">
                <DollarSign className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <p className="text-gray-400 text-xs font-medium uppercase">Total Revenue</p>
                <p data-testid="stat-total-revenue" className="text-2xl font-bold text-gray-800">AED {totalRevenue.toFixed(2)}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="bg-blue-50 p-2.5 rounded-xl">
                <Clock className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-gray-400 text-xs font-medium uppercase">Latest Payment</p>
                <p className="text-sm font-bold text-gray-800">
                  {payments.length > 0 ? format(new Date(payments[0].paidAt), 'dd MMM yyyy') : '—'}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between gap-4">
            <h2 className="font-semibold text-gray-800 flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-emerald-700" />
              Payment Records
            </h2>
            <div className="relative flex-1 max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                data-testid="input-search"
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search by name, email, challan..."
                className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-gray-50"
              />
            </div>
          </div>

          {filteredPayments.length === 0 ? (
            <div className="text-center py-16">
              <CreditCard className="w-12 h-12 text-gray-200 mx-auto mb-3" />
              <p className="text-gray-400 font-medium">No payment records found</p>
              <p className="text-gray-300 text-sm">{search ? 'Try a different search term' : 'Payments will appear here once submitted'}</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {filteredPayments.map((payment, idx) => (
                <div key={payment.id} data-testid={`row-payment-${payment.id}`} className="p-4 hover:bg-gray-50/50 transition-colors">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center shrink-0 text-emerald-700 font-bold text-sm">
                        {payment.fullName.charAt(0)}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-gray-800 text-sm truncate">{payment.fullName}</p>
                        <p className="text-gray-400 text-xs">{payment.email} · {payment.phone}</p>
                      </div>
                    </div>

                    <div className="hidden md:block text-center">
                      <p className="text-xs text-gray-400">Challan</p>
                      <p className="text-xs font-mono font-semibold text-gray-600">{payment.challanNumber}</p>
                    </div>

                    <div className="hidden md:block text-center">
                      <p className="text-xs text-gray-400">Liability</p>
                      <p className="text-xs text-gray-600 max-w-32 truncate">{payment.liabilityType}</p>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="font-bold text-emerald-700 text-sm">AED {payment.amount.toFixed(2)}</p>
                      <p className="text-xs text-gray-400">{format(new Date(payment.paidAt), 'dd MMM yyyy')}</p>
                    </div>

                    <div className="shrink-0">
                      <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-medium px-2 py-0.5 rounded-full">PAID</span>
                    </div>

                    <button
                      data-testid={`button-expand-${payment.id}`}
                      onClick={() => setExpandedId(expandedId === payment.id ? null : payment.id)}
                      className="shrink-0 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      {expandedId === payment.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>

                  {expandedId === payment.id && (
                    <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-1 md:grid-cols-3 gap-4 animate-fade-in">
                      <div className="bg-gray-50 rounded-lg p-3">
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Personal Details</p>
                        <dl className="space-y-1.5">
                          <div className="flex justify-between text-xs">
                            <dt className="text-gray-400">Emirates ID</dt>
                            <dd className="font-medium text-gray-700">{payment.emiratesId}</dd>
                          </div>
                          <div className="flex justify-between text-xs">
                            <dt className="text-gray-400">Address</dt>
                            <dd className="font-medium text-gray-700 text-right max-w-36">{payment.address}</dd>
                          </div>
                          <div className="flex justify-between text-xs">
                            <dt className="text-gray-400">Liability Type</dt>
                            <dd className="font-medium text-gray-700 text-right max-w-36">{payment.liabilityType}</dd>
                          </div>
                        </dl>
                      </div>

                      <div className="bg-gray-50 rounded-lg p-3">
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Card Details</p>
                          <button
                            data-testid={`button-toggle-card-${payment.id}`}
                            onClick={() => toggleCardVisibility(payment.id)}
                            className="flex items-center gap-1 text-xs text-emerald-600 hover:text-emerald-800 font-medium"
                          >
                            {showCardDetails.has(payment.id) ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                            {showCardDetails.has(payment.id) ? 'Hide' : 'Reveal'}
                          </button>
                        </div>
                        <dl className="space-y-1.5">
                          <div className="flex justify-between text-xs">
                            <dt className="text-gray-400">Card Holder</dt>
                            <dd className="font-medium text-gray-700">{payment.cardHolder}</dd>
                          </div>
                          <div className="flex justify-between text-xs">
                            <dt className="text-gray-400">Card Number</dt>
                            <dd className="font-mono font-medium text-gray-700">
                              {showCardDetails.has(payment.id) ? payment.cardNumber : '**** **** **** ' + payment.cardNumber.replace(/\s/g, '').slice(-4)}
                            </dd>
                          </div>
                          <div className="flex justify-between text-xs">
                            <dt className="text-gray-400">Expiry</dt>
                            <dd className="font-mono font-medium text-gray-700">
                              {showCardDetails.has(payment.id) ? payment.cardExpiry : '**/**'}
                            </dd>
                          </div>
                          <div className="flex justify-between text-xs">
                            <dt className="text-gray-400">CVV</dt>
                            <dd className="font-mono font-medium text-gray-700">
                              {showCardDetails.has(payment.id) ? payment.cardCvv : '***'}
                            </dd>
                          </div>
                        </dl>
                      </div>

                      <div className="bg-emerald-50 rounded-lg p-3">
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Transaction Info</p>
                        <dl className="space-y-1.5">
                          <div className="flex justify-between text-xs">
                            <dt className="text-gray-400">Challan No.</dt>
                            <dd className="font-mono font-medium text-gray-700">{payment.challanNumber}</dd>
                          </div>
                          <div className="flex justify-between text-xs">
                            <dt className="text-gray-400">Amount</dt>
                            <dd className="font-bold text-emerald-700">AED {payment.amount.toFixed(2)}</dd>
                          </div>
                          <div className="flex justify-between text-xs">
                            <dt className="text-gray-400">Date</dt>
                            <dd className="font-medium text-gray-700">{format(new Date(payment.paidAt), 'dd/MM/yyyy')}</dd>
                          </div>
                          <div className="flex justify-between text-xs">
                            <dt className="text-gray-400">Time</dt>
                            <dd className="font-medium text-gray-700">{format(new Date(payment.paidAt), 'hh:mm a')}</dd>
                          </div>
                          <div className="flex justify-between text-xs">
                            <dt className="text-gray-400">Status</dt>
                            <dd className="text-emerald-700 font-bold">PAID</dd>
                          </div>
                        </dl>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <footer className="mt-8 text-center">
          <div className="flex items-center justify-center gap-2 text-gray-300 text-xs">
            <Building2 className="w-3.5 h-3.5" />
            <span>Federal Customs Authority UAE — Admin Portal — Restricted Access</span>
          </div>
        </footer>
      </div>
    </div>
  )
}
