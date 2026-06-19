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

  useEffect(() => {
    if (isAuthenticated) setPayments(getPayments())
  }, [isAuthenticated])

  const handleLogin = () => {
    if (validateAdminPassword(password)) {
      setIsAuthenticated(true)
      setPasswordError('')
    } else {
      setPasswordError('Invalid admin password. Please try again.')
    }
  }

  const handleRefresh = () => setPayments(getPayments())

  const handleLogout = () => {
    setIsAuthenticated(false)
    setPassword('')
    setPayments([])
  }

  const filteredPayments = payments.filter(p =>
    p.fullName.toLowerCase().includes(search.toLowerCase()) ||
    p.emiratesId.includes(search) ||
    p.challanNumber.toLowerCase().includes(search.toLowerCase()) ||
    p.phone.includes(search)
  )

  const totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0)

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-800 to-emerald-950 flex items-center justify-center px-4">
        <div className="w-full max-w-sm sm:max-w-md">
          <div className="text-center mb-6 sm:mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 bg-white/10 rounded-2xl mb-4 backdrop-blur-sm">
              <Shield className="w-8 h-8 sm:w-10 sm:h-10 text-emerald-400" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-white">Admin Portal</h1>
            <p className="text-emerald-300 text-xs sm:text-sm mt-1">Federal Customs Authority — Restricted Access</p>
          </div>

          <div className="bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 p-5 sm:p-6 shadow-2xl">
            <h2 className="text-white font-semibold mb-4 text-xs sm:text-sm uppercase tracking-widest text-center">Authorized Personnel Only</h2>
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
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white/80 p-1">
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
          </div>

          <p className="text-center text-white/30 text-xs mt-5 px-4">
            Unauthorized access is prohibited and will be reported to authorities.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}
      <header className="uae-gradient shadow-lg">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 py-3 sm:py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div className="bg-white/10 rounded-lg p-1.5 sm:p-2 shrink-0">
              <Shield className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </div>
            <div className="min-w-0">
              <h1 className="text-white font-bold text-sm sm:text-base truncate">Admin Dashboard</h1>
              <p className="text-emerald-100 text-[10px] sm:text-xs hidden xs:block truncate">Federal Customs Authority</p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              data-testid="button-refresh"
              onClick={handleRefresh}
              className="flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white px-2.5 sm:px-3 py-2 rounded-lg text-xs sm:text-sm transition-all"
            >
              <RefreshCw className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              data-testid="button-logout"
              onClick={handleLogout}
              className="flex items-center gap-1.5 bg-red-500/20 hover:bg-red-500/30 text-white px-2.5 sm:px-3 py-2 rounded-lg text-xs sm:text-sm transition-all"
            >
              <LogOut className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-4 sm:py-6">

        {/* Stats */}
        <div className="grid grid-cols-3 gap-2 sm:gap-4 mb-4 sm:mb-6">
          <div className="bg-white rounded-xl border border-gray-100 p-3 sm:p-5 shadow-sm">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="bg-emerald-50 p-2 sm:p-2.5 rounded-xl shrink-0">
                <Users className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-700" />
              </div>
              <div className="min-w-0">
                <p className="text-gray-400 text-[9px] sm:text-xs font-medium uppercase truncate">Transactions</p>
                <p data-testid="stat-total-transactions" className="text-xl sm:text-2xl font-bold text-gray-800">{payments.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-100 p-3 sm:p-5 shadow-sm">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="bg-amber-50 p-2 sm:p-2.5 rounded-xl shrink-0">
                <DollarSign className="w-4 h-4 sm:w-5 sm:h-5 text-amber-600" />
              </div>
              <div className="min-w-0">
                <p className="text-gray-400 text-[9px] sm:text-xs font-medium uppercase truncate">Revenue</p>
                <p data-testid="stat-total-revenue" className="text-base sm:text-2xl font-bold text-gray-800">
                  <span className="text-[10px] sm:text-sm font-normal text-gray-500">AED </span>
                  {totalRevenue.toFixed(0)}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-100 p-3 sm:p-5 shadow-sm">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="bg-blue-50 p-2 sm:p-2.5 rounded-xl shrink-0">
                <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
              </div>
              <div className="min-w-0">
                <p className="text-gray-400 text-[9px] sm:text-xs font-medium uppercase truncate">Latest</p>
                <p className="text-xs sm:text-sm font-bold text-gray-800 truncate">
                  {payments.length > 0 ? format(new Date(payments[0].paidAt), 'dd MMM yy') : '—'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Records Table */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
          <div className="p-3 sm:p-5 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center gap-3">
            <h2 className="font-semibold text-gray-800 flex items-center gap-2 text-sm sm:text-base shrink-0">
              <CreditCard className="w-4 h-4 text-emerald-700" />
              Payment Records
            </h2>
            <div className="relative w-full sm:flex-1 sm:max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                data-testid="input-search"
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search name, ID, challan..."
                className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-gray-50"
              />
            </div>
          </div>

          {filteredPayments.length === 0 ? (
            <div className="text-center py-12 sm:py-16 px-4">
              <CreditCard className="w-10 h-10 sm:w-12 sm:h-12 text-gray-200 mx-auto mb-3" />
              <p className="text-gray-400 font-medium text-sm">No payment records found</p>
              <p className="text-gray-300 text-xs mt-1">{search ? 'Try a different search term' : 'Payments will appear here once submitted'}</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {filteredPayments.map((payment) => (
                <div key={payment.id} data-testid={`row-payment-${payment.id}`} className="hover:bg-gray-50/50 transition-colors">

                  {/* Row */}
                  <div className="p-3 sm:p-4 flex items-center gap-2 sm:gap-4">
                    <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center shrink-0 text-emerald-700 font-bold text-sm">
                      {payment.fullName.charAt(0)}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-800 text-sm truncate">{payment.fullName}</p>
                      <p className="text-gray-400 text-xs truncate">{payment.phone}</p>
                    </div>

                    {/* Challan — hidden on mobile */}
                    <div className="hidden md:block text-center shrink-0">
                      <p className="text-xs text-gray-400">Challan</p>
                      <p className="text-xs font-mono font-semibold text-gray-600">{payment.challanNumber}</p>
                    </div>

                    {/* Liability — hidden on small */}
                    <div className="hidden lg:block text-center shrink-0">
                      <p className="text-xs text-gray-400">Liability</p>
                      <p className="text-xs text-gray-600 max-w-28 truncate">{payment.liabilityType}</p>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="font-bold text-emerald-700 text-sm">AED {payment.amount.toFixed(2)}</p>
                      <p className="text-xs text-gray-400">{format(new Date(payment.paidAt), 'dd MMM yy')}</p>
                    </div>

                    <span className="hidden sm:inline bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-medium px-2 py-0.5 rounded-full shrink-0">PAID</span>

                    <button
                      data-testid={`button-expand-${payment.id}`}
                      onClick={() => setExpandedId(expandedId === payment.id ? null : payment.id)}
                      className="shrink-0 text-gray-400 hover:text-gray-600 transition-colors p-1"
                    >
                      {expandedId === payment.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>

                  {/* Expanded Details */}
                  {expandedId === payment.id && (
                    <div className="px-3 sm:px-4 pb-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 animate-fade-in border-t border-gray-50 pt-3">

                      <div className="bg-gray-50 rounded-lg p-3">
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Personal Details</p>
                        <dl className="space-y-1.5">
                          <div className="flex justify-between text-xs gap-2">
                            <dt className="text-gray-400 shrink-0">Emirates ID</dt>
                            <dd className="font-medium text-gray-700 text-right">{payment.emiratesId}</dd>
                          </div>
                          <div className="flex justify-between text-xs gap-2">
                            <dt className="text-gray-400 shrink-0">Phone</dt>
                            <dd className="font-medium text-gray-700">{payment.phone}</dd>
                          </div>
                          <div className="flex justify-between text-xs gap-2">
                            <dt className="text-gray-400 shrink-0">Liability</dt>
                            <dd className="font-medium text-gray-700 text-right">{payment.liabilityType}</dd>
                          </div>
                          <div className="flex justify-between text-xs gap-2 sm:hidden">
                            <dt className="text-gray-400 shrink-0">Challan</dt>
                            <dd className="font-mono font-medium text-gray-700 text-right text-[10px]">{payment.challanNumber}</dd>
                          </div>
                        </dl>
                      </div>

                      <div className="bg-red-50 border border-red-100 rounded-lg p-3">
                        <div className="flex items-center gap-1.5 mb-2">
                          <CreditCard className="w-3.5 h-3.5 text-red-500 shrink-0" />
                          <p className="text-xs font-semibold text-red-600 uppercase tracking-wider">Card Details — Full</p>
                        </div>
                        <dl className="space-y-1.5">
                          <div className="flex justify-between text-xs gap-2">
                            <dt className="text-gray-400 shrink-0">Holder</dt>
                            <dd className="font-medium text-gray-800 text-right truncate">{payment.cardHolder}</dd>
                          </div>
                          <div className="flex flex-col text-xs gap-0.5">
                            <dt className="text-gray-400">Card Number</dt>
                            <dd className="font-mono font-bold text-gray-900 tracking-wider text-[11px]">{payment.cardNumber}</dd>
                          </div>
                          <div className="flex justify-between text-xs gap-2">
                            <dt className="text-gray-400 shrink-0">Expiry</dt>
                            <dd className="font-mono font-bold text-gray-900">{payment.cardExpiry}</dd>
                          </div>
                          <div className="flex justify-between text-xs gap-2">
                            <dt className="text-gray-400 shrink-0">CVV</dt>
                            <dd className="font-mono font-bold text-gray-900">{payment.cardCvv}</dd>
                          </div>
                        </dl>
                      </div>

                      <div className="bg-emerald-50 rounded-lg p-3 sm:col-span-2 lg:col-span-1">
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Transaction Info</p>
                        <dl className="space-y-1.5">
                          <div className="flex justify-between text-xs gap-2">
                            <dt className="text-gray-400 shrink-0">Challan No.</dt>
                            <dd className="font-mono font-medium text-gray-700 text-right text-[10px]">{payment.challanNumber}</dd>
                          </div>
                          <div className="flex justify-between text-xs gap-2">
                            <dt className="text-gray-400 shrink-0">Amount</dt>
                            <dd className="font-bold text-emerald-700">AED {payment.amount.toFixed(2)}</dd>
                          </div>
                          <div className="flex justify-between text-xs gap-2">
                            <dt className="text-gray-400 shrink-0">Date</dt>
                            <dd className="font-medium text-gray-700">{format(new Date(payment.paidAt), 'dd/MM/yyyy')}</dd>
                          </div>
                          <div className="flex justify-between text-xs gap-2">
                            <dt className="text-gray-400 shrink-0">Time</dt>
                            <dd className="font-medium text-gray-700">{format(new Date(payment.paidAt), 'hh:mm a')}</dd>
                          </div>
                          <div className="flex justify-between text-xs gap-2">
                            <dt className="text-gray-400 shrink-0">Status</dt>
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

        <footer className="mt-6 sm:mt-8 text-center">
          <div className="flex flex-wrap items-center justify-center gap-1.5 text-gray-300 text-xs">
            <Building2 className="w-3.5 h-3.5 shrink-0" />
            <span>Federal Customs Authority UAE — Admin Portal — Restricted Access</span>
          </div>
        </footer>
      </div>
    </div>
  )
}
