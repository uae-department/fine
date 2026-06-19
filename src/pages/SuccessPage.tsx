import { useEffect, useState } from 'react'
import { useParams } from 'wouter'
import { CheckCircle2, Download, Shield, Building2, Clock, CreditCard, User, Hash } from 'lucide-react'
import { getPayments, type PaymentRecord } from '@/lib/storage'
import { format } from 'date-fns'

export default function SuccessPage() {
  const params = useParams<{ challan: string }>()
  const [payment, setPayment] = useState<PaymentRecord | null>(null)

  useEffect(() => {
    const payments = getPayments()
    const found = payments.find(p => p.challanNumber === params.challan)
    setPayment(found || null)
  }, [params.challan])

  const handlePrint = () => {
    window.print()
  }

  if (!payment) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-emerald-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500">Loading receipt...</p>
        </div>
      </div>
    )
  }

  const paidDate = new Date(payment.paidAt)

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-emerald-50/30 to-slate-100">
      <header className="uae-gradient shadow-xl print:shadow-none">
        <div className="max-w-3xl mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <div className="bg-white/10 rounded-xl p-2.5 backdrop-blur-sm">
              <div className="flex items-center gap-1">
                <div className="w-2 h-8 bg-[#00732F] rounded-sm"></div>
                <div className="w-2 h-8 bg-white rounded-sm"></div>
                <div className="w-2 h-8 bg-[#FF0000] rounded-sm"></div>
                <div className="w-1 h-8 bg-[#000000] rounded-sm ml-0.5"></div>
              </div>
            </div>
            <div>
              <h1 className="text-white font-bold text-xl leading-tight">Federal Customs Authority</h1>
              <p className="text-emerald-100 text-xs font-medium tracking-wide uppercase">هيئة الجمارك الاتحادية — United Arab Emirates</p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="text-center mb-8 animate-slide-up">
          <div className="relative inline-flex items-center justify-center mb-5">
            <div className="absolute inset-0 rounded-full bg-emerald-500/20 animate-pulse-ring"></div>
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center shadow-lg animate-checkmark">
              <CheckCircle2 className="w-12 h-12 text-white" strokeWidth={2.5} />
            </div>
          </div>
          <h2 data-testid="status-payment-success" className="text-3xl font-bold text-gray-800 mb-2">Challan Paid Successfully!</h2>
          <p className="text-gray-500 text-lg">دفع الاشعار بنجاح</p>
          <p className="text-gray-400 text-sm mt-2">Your customs liability payment has been processed and recorded.</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-5 animate-slide-up">
          <div className="uae-gradient px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-emerald-100 text-xs uppercase tracking-widest font-medium">Official Payment Receipt</p>
                <p className="text-white text-xs mt-0.5">إيصال الدفع الرسمي</p>
              </div>
              <div className="text-right">
                <p className="text-emerald-100 text-xs">Challan Number</p>
                <p data-testid="text-challan-number" className="text-white font-bold text-lg tracking-wider">{payment.challanNumber}</p>
              </div>
            </div>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="bg-emerald-50 p-1.5 rounded-lg mt-0.5">
                    <User className="w-4 h-4 text-emerald-700" />
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs font-medium uppercase tracking-wider">Full Name</p>
                    <p data-testid="text-full-name" className="text-gray-800 font-semibold">{payment.fullName}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="bg-emerald-50 p-1.5 rounded-lg mt-0.5">
                    <Hash className="w-4 h-4 text-emerald-700" />
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs font-medium uppercase tracking-wider">Emirates ID</p>
                    <p className="text-gray-800 font-semibold">{payment.emiratesId}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="bg-emerald-50 p-1.5 rounded-lg mt-0.5">
                    <Hash className="w-4 h-4 text-emerald-700" />
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs font-medium uppercase tracking-wider">Mobile</p>
                    <p className="text-gray-800 font-semibold">{payment.phone}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="bg-emerald-50 p-1.5 rounded-lg mt-0.5">
                    <Shield className="w-4 h-4 text-emerald-700" />
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs font-medium uppercase tracking-wider">Liability Type</p>
                    <p className="text-gray-800 font-semibold">{payment.liabilityType}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="bg-emerald-50 p-1.5 rounded-lg mt-0.5">
                    <CreditCard className="w-4 h-4 text-emerald-700" />
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs font-medium uppercase tracking-wider">Payment Method</p>
                    <p className="text-gray-800 font-semibold">**** **** **** {payment.cardNumber.replace(/\s/g, '').slice(-4)}</p>
                    <p className="text-gray-400 text-xs">{payment.cardHolder}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="bg-emerald-50 p-1.5 rounded-lg mt-0.5">
                    <Clock className="w-4 h-4 text-emerald-700" />
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs font-medium uppercase tracking-wider">Payment Date & Time</p>
                    <p data-testid="text-payment-date" className="text-gray-800 font-semibold">{format(paidDate, 'dd MMM yyyy')}</p>
                    <p className="text-gray-500 text-xs">{format(paidDate, 'hh:mm:ss a')} — UAE Standard Time</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="bg-amber-50 p-1.5 rounded-lg mt-0.5">
                    <Building2 className="w-4 h-4 text-amber-600" />
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs font-medium uppercase tracking-wider">Amount Paid</p>
                    <p data-testid="text-amount-paid" className="text-emerald-700 font-bold text-xl">AED 5.00</p>
                    <p className="text-gray-400 text-xs">Five UAE Dirhams Only</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 mb-6">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <div>
                  <p className="text-emerald-800 font-semibold text-sm">Payment Confirmed</p>
                  <p className="text-emerald-600 text-xs">This receipt serves as official proof of payment. Reference: {payment.challanNumber}</p>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <button data-testid="button-print-receipt" onClick={handlePrint} className="flex-1 flex items-center justify-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-3 rounded-xl transition-all shadow-md hover:shadow-lg text-sm">
                <Download className="w-4 h-4" />
                Print / Download Receipt
              </button>
              <a data-testid="link-new-payment" href="/" className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 font-medium transition-all text-sm">
                New Payment
              </a>
            </div>
          </div>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800 animate-slide-up">
          <p className="font-semibold mb-1">Important Notice</p>
          <p className="text-xs leading-relaxed">Please keep this receipt for your records. For any queries regarding your payment, contact the Federal Customs Authority at <strong>+971 4 317 0000</strong> or email <strong>info@customs.gov.ae</strong>, quoting your challan number <strong>{payment.challanNumber}</strong>.</p>
        </div>

        <footer className="mt-8 text-center">
          <div className="flex items-center justify-center gap-2 text-gray-400 text-xs">
            <Building2 className="w-3.5 h-3.5" />
            <span>Federal Customs Authority — Government of United Arab Emirates</span>
            <Shield className="w-3.5 h-3.5" />
          </div>
        </footer>
      </div>
    </div>
  )
}
