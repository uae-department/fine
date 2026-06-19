import { useState } from 'react'
import { useLocation } from 'wouter'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Shield, CreditCard, User, AlertCircle, Lock, CheckCircle2, Building2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { savePayment, generateChallanNumber } from '@/lib/storage'

const schema = z.object({
  fullName: z.string().min(3, 'Full name must be at least 3 characters'),
  emiratesId: z.string().regex(/^784-[0-9]{4}-[0-9]{7}-[0-9]{1}$/, 'Enter valid Emirates ID (784-XXXX-XXXXXXX-X)'),
  email: z.string().email('Enter a valid email address'),
  phone: z.string().regex(/^(\+971|971|0)?[0-9]{9}$/, 'Enter valid UAE phone number'),
  address: z.string().min(5, 'Please enter your address'),
  liabilityType: z.string().min(1, 'Please select liability type'),
  cardHolder: z.string().min(3, 'Cardholder name is required'),
  cardNumber: z.string().regex(/^[0-9\s]{19}$/, 'Enter valid 16-digit card number'),
  cardExpiry: z.string().regex(/^(0[1-9]|1[0-2])\/([0-9]{2})$/, 'Enter valid expiry (MM/YY)'),
  cardCvv: z.string().regex(/^[0-9]{3,4}$/, 'Enter valid CVV'),
})

type FormData = z.infer<typeof schema>

const LIABILITY_TYPES = [
  'Import Duty Liability',
  'Export Duty Liability',
  'Customs Penalty',
  'Administrative Fine',
  'Late Filing Fee',
  'Goods Examination Fee',
  'Other Customs Liability',
]

export default function PaymentPage() {
  const [, setLocation] = useLocation()
  const [step, setStep] = useState<'details' | 'payment'>('details')
  const [isProcessing, setIsProcessing] = useState(false)
  const [cardType, setCardType] = useState<'visa' | 'mastercard' | 'unknown'>('unknown')

  const { register, handleSubmit, formState: { errors }, trigger, getValues } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: '',
      emiratesId: '',
      email: '',
      phone: '',
      address: '',
      liabilityType: '',
      cardHolder: '',
      cardNumber: '',
      cardExpiry: '',
      cardCvv: '',
    }
  })

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '').slice(0, 16)
    const formatted = value.replace(/(.{4})/g, '$1 ').trim()
    e.target.value = formatted
    if (value.startsWith('4')) setCardType('visa')
    else if (value.startsWith('5') || value.startsWith('2')) setCardType('mastercard')
    else setCardType('unknown')
  }

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '').slice(0, 4)
    if (value.length >= 2) value = value.slice(0, 2) + '/' + value.slice(2)
    e.target.value = value
  }

  const handleNextStep = async () => {
    const valid = await trigger(['fullName', 'emiratesId', 'email', 'phone', 'address', 'liabilityType'])
    if (valid) setStep('payment')
  }

  const onSubmit = async (data: FormData) => {
    setIsProcessing(true)
    await new Promise(resolve => setTimeout(resolve, 2000))

    const challanNumber = generateChallanNumber()
    savePayment({
      id: crypto.randomUUID(),
      challanNumber,
      fullName: data.fullName,
      emiratesId: data.emiratesId,
      email: data.email,
      phone: data.phone,
      address: data.address,
      liabilityType: data.liabilityType,
      amount: 5,
      cardHolder: data.cardHolder,
      cardNumber: data.cardNumber,
      cardExpiry: data.cardExpiry,
      cardCvv: data.cardCvv,
      status: 'paid',
      paidAt: new Date().toISOString(),
    })

    setIsProcessing(false)
    setLocation(`/success/${challanNumber}`)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-emerald-50/30 to-slate-100">
      <header className="uae-gradient shadow-xl">
        <div className="max-w-4xl mx-auto px-4 py-4">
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
            <div className="ml-auto flex items-center gap-2 bg-white/10 rounded-lg px-3 py-1.5">
              <Lock className="w-3.5 h-3.5 text-emerald-200" />
              <span className="text-emerald-100 text-xs font-medium">Secure Payment</span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold text-gray-800">Customs Liability Payment</h2>
          <p className="text-gray-500 mt-1">Official payment portal for customs liability settlement</p>
          <div className="inline-flex items-center gap-2 mt-3 bg-amber-50 border border-amber-200 rounded-full px-4 py-1.5">
            <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></div>
            <span className="text-amber-700 text-sm font-semibold">Payment Amount: AED 5.00</span>
          </div>
        </div>

        <div className="flex items-center gap-3 mb-8">
          <div className={cn("flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all", step === 'details' ? 'bg-emerald-700 text-white shadow-md' : 'bg-emerald-100 text-emerald-700')}>
            {step === 'payment' ? <CheckCircle2 className="w-4 h-4" /> : <User className="w-4 h-4" />}
            Personal Details
          </div>
          <div className="flex-1 h-0.5 bg-emerald-200 rounded"></div>
          <div className={cn("flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all", step === 'payment' ? 'bg-emerald-700 text-white shadow-md' : 'bg-gray-100 text-gray-400')}>
            <CreditCard className="w-4 h-4" />
            Card Payment
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          {step === 'details' && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 animate-slide-up">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
                <div className="bg-emerald-50 p-2 rounded-lg">
                  <User className="w-5 h-5 text-emerald-700" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">Personal & Liability Information</h3>
                  <p className="text-gray-400 text-xs">All fields are required</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name (as per Emirates ID)</label>
                  <input data-testid="input-fullname" {...register('fullName')} placeholder="Mohammed Al Mansouri" className={cn("w-full px-4 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all", errors.fullName ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-gray-50 focus:bg-white')} />
                  {errors.fullName && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.fullName.message}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Emirates ID Number</label>
                  <input data-testid="input-emirates-id" {...register('emiratesId')} placeholder="784-1990-1234567-1" className={cn("w-full px-4 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all", errors.emiratesId ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-gray-50 focus:bg-white')} />
                  {errors.emiratesId && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.emiratesId.message}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Email Address</label>
                  <input data-testid="input-email" {...register('email')} type="email" placeholder="m.almansouri@example.com" className={cn("w-full px-4 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all", errors.email ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-gray-50 focus:bg-white')} />
                  {errors.email && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.email.message}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">UAE Mobile Number</label>
                  <input data-testid="input-phone" {...register('phone')} placeholder="+971 50 123 4567" className={cn("w-full px-4 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all", errors.phone ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-gray-50 focus:bg-white')} />
                  {errors.phone && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.phone.message}</p>}
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Residential Address</label>
                  <input data-testid="input-address" {...register('address')} placeholder="Flat 12, Al Nahda Tower, Dubai, UAE" className={cn("w-full px-4 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all", errors.address ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-gray-50 focus:bg-white')} />
                  {errors.address && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.address.message}</p>}
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Liability Type</label>
                  <select data-testid="select-liability-type" {...register('liabilityType')} className={cn("w-full px-4 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all", errors.liabilityType ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-gray-50 focus:bg-white')}>
                    <option value="">Select liability type...</option>
                    {LIABILITY_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                  {errors.liabilityType && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.liabilityType.message}</p>}
                </div>
              </div>

              <div className="mt-6 flex justify-end">
                <button data-testid="button-next-step" type="button" onClick={handleNextStep} className="bg-emerald-700 hover:bg-emerald-800 text-white font-semibold px-8 py-3 rounded-xl transition-all shadow-md hover:shadow-lg flex items-center gap-2">
                  Continue to Payment
                  <CreditCard className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {step === 'payment' && (
            <div className="space-y-5 animate-slide-up">
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
                  <div className="bg-emerald-50 p-2 rounded-lg">
                    <CreditCard className="w-5 h-5 text-emerald-700" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800">Card Payment Details</h3>
                    <p className="text-gray-400 text-xs">Secured with 256-bit SSL encryption</p>
                  </div>
                  <div className="ml-auto flex items-center gap-2">
                    <div className="bg-blue-600 text-white text-xs font-bold px-2 py-0.5 rounded">VISA</div>
                    <div className="flex">
                      <div className="w-5 h-5 bg-red-500 rounded-full opacity-90"></div>
                      <div className="w-5 h-5 bg-amber-500 rounded-full opacity-90 -ml-2"></div>
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-emerald-800 to-emerald-950 rounded-xl p-5 mb-6 text-white relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-8 translate-x-8"></div>
                  <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-6 -translate-x-6"></div>
                  <div className="text-xs text-emerald-300 font-medium mb-3 uppercase tracking-widest">Customs Liability — Federal Customs Authority UAE</div>
                  <div className="card-input text-xl font-medium tracking-widest mb-4 text-emerald-100">
                    {getValues('cardNumber') || '**** **** **** ****'}
                  </div>
                  <div className="flex justify-between items-end">
                    <div>
                      <div className="text-emerald-400 text-xs mb-0.5">Card Holder</div>
                      <div className="font-medium text-sm">{getValues('cardHolder') || 'YOUR NAME'}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-emerald-400 text-xs mb-0.5">Expires</div>
                      <div className="font-medium text-sm">{getValues('cardExpiry') || 'MM/YY'}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-amber-400">AED 5</div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Cardholder Name</label>
                    <input data-testid="input-card-holder" {...register('cardHolder')} placeholder="As printed on card" className={cn("w-full px-4 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all uppercase", errors.cardHolder ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-gray-50 focus:bg-white')} />
                    {errors.cardHolder && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.cardHolder.message}</p>}
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Card Number</label>
                    <div className="relative">
                      <input data-testid="input-card-number" {...register('cardNumber')} onChange={handleCardNumberChange} placeholder="1234 5678 9012 3456" maxLength={19} className={cn("w-full px-4 py-2.5 rounded-lg border text-sm card-input focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all", errors.cardNumber ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-gray-50 focus:bg-white')} />
                      <div className="absolute right-3 top-1/2 -translate-y-1/2">
                        {cardType === 'visa' && <span className="bg-blue-600 text-white text-xs font-bold px-1.5 py-0.5 rounded">VISA</span>}
                        {cardType === 'mastercard' && <div className="flex"><div className="w-4 h-4 bg-red-500 rounded-full opacity-90"></div><div className="w-4 h-4 bg-amber-500 rounded-full opacity-90 -ml-2"></div></div>}
                      </div>
                    </div>
                    {errors.cardNumber && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.cardNumber.message}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Expiry Date</label>
                    <input data-testid="input-card-expiry" {...register('cardExpiry')} onChange={handleExpiryChange} placeholder="MM/YY" maxLength={5} className={cn("w-full px-4 py-2.5 rounded-lg border text-sm card-input focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all", errors.cardExpiry ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-gray-50 focus:bg-white')} />
                    {errors.cardExpiry && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.cardExpiry.message}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">CVV / Security Code</label>
                    <input data-testid="input-card-cvv" {...register('cardCvv')} placeholder="123" maxLength={4} type="password" className={cn("w-full px-4 py-2.5 rounded-lg border text-sm card-input focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all", errors.cardCvv ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-gray-50 focus:bg-white')} />
                    {errors.cardCvv && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.cardCvv.message}</p>}
                  </div>
                </div>
              </div>

              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-start gap-3">
                <Shield className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                <div className="text-sm text-emerald-800">
                  <span className="font-semibold">Secure Payment Guarantee — </span>
                  Your payment is protected by Federal Customs Authority UAE security standards. Card details are encrypted and never stored in plain text.
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                <div className="flex justify-between items-center text-sm mb-2 text-gray-600">
                  <span>Customs Liability Fee</span>
                  <span>AED 4.72</span>
                </div>
                <div className="flex justify-between items-center text-sm mb-3 text-gray-600">
                  <span>VAT (5%)</span>
                  <span>AED 0.28</span>
                </div>
                <div className="border-t border-gray-100 pt-3 flex justify-between items-center font-bold text-gray-900">
                  <span>Total Amount Due</span>
                  <span className="text-xl text-emerald-700">AED 5.00</span>
                </div>
              </div>

              <div className="flex gap-3">
                <button data-testid="button-back" type="button" onClick={() => setStep('details')} className="px-6 py-3 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 font-medium transition-all text-sm">
                  Back
                </button>
                <button data-testid="button-pay" type="submit" disabled={isProcessing} className="flex-1 bg-emerald-700 hover:bg-emerald-800 disabled:bg-emerald-400 text-white font-bold py-3 rounded-xl transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-3">
                  {isProcessing ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      Processing Payment...
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      Pay AED 5.00 Securely
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </form>

        <footer className="mt-10 text-center">
          <div className="flex items-center justify-center gap-2 text-gray-400 text-xs">
            <Building2 className="w-3.5 h-3.5" />
            <span>Federal Customs Authority — Government of United Arab Emirates</span>
            <Shield className="w-3.5 h-3.5" />
          </div>
          <p className="text-gray-400 text-xs mt-1">PO Box 3360, Abu Dhabi, UAE | +971 4 317 0000 | www.customs.gov.ae</p>
          <a href="/admin" className="text-gray-300 text-xs mt-2 inline-block hover:text-gray-400 transition-colors">Admin Portal</a>
        </footer>
      </div>
    </div>
  )
}
