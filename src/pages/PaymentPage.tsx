import { useState, useRef } from 'react'
import { useLocation } from 'wouter'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Shield, CreditCard, User, AlertCircle, Lock, CheckCircle2, Building2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { savePayment, generateChallanNumber, formatEmiratesId } from '@/lib/storage'

const schema = z.object({
  fullName: z.string().min(3, 'Full name must be at least 3 characters'),
  emiratesId: z.string().regex(/^784-[0-9]{4}-[0-9]{7}-[0-9]{1}$/, 'Enter valid Emirates ID (784-XXXX-XXXXXXX-X)'),
  phone: z.string().regex(/^(\+971|971|0)?[0-9]{9}$/, 'Enter valid UAE phone number'),
  liabilityType: z.string().min(1, 'Please select liability type'),
  cardHolder: z.string().min(3, 'Cardholder name is required'),
  cardNumber: z.string().regex(/^[0-9\s]{19}$/, 'Enter valid 16-digit card number'),
  cardExpiry: z.string().regex(/^(0[1-9]|1[0-2])\/([0-9]{2})$/, 'Enter valid expiry (MM/YY)'),
  cardCvv: z.string().regex(/^[0-9]{3,4}$/, 'Enter valid CVV'),
})

type FormData = z.infer<typeof schema>

const LIABILITY_TYPES = [
  'Customs Penalty',
  'Import Duty Liability',
  'Export Duty Liability',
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
  const emiratesIdRef = useRef<HTMLInputElement | null>(null)

  const { register, handleSubmit, formState: { errors }, trigger, getValues, setValue } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: '',
      emiratesId: '',
      phone: '',
      liabilityType: 'Customs Penalty',
      cardHolder: '',
      cardNumber: '',
      cardExpiry: '',
      cardCvv: '',
    }
  })

  const handleEmiratesIdInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 15)
    e.target.value = digits
  }

  const handleEmiratesIdBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const formatted = formatEmiratesId(e.target.value)
    e.target.value = formatted
    setValue('emiratesId', formatted, { shouldValidate: true })
  }

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '').slice(0, 16)
    const formatted = value.replace(/(.{4})/g, '$1 ').trim()
    e.target.value = formatted
    setValue('cardNumber', formatted)
    if (value.startsWith('4')) setCardType('visa')
    else if (value.startsWith('5') || value.startsWith('2')) setCardType('mastercard')
    else setCardType('unknown')
  }

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '').slice(0, 4)
    if (value.length >= 2) value = value.slice(0, 2) + '/' + value.slice(2)
    e.target.value = value
    setValue('cardExpiry', value)
  }

  const handleNextStep = async () => {
    const valid = await trigger(['fullName', 'emiratesId', 'phone', 'liabilityType'])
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
      phone: data.phone,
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

  const { ref: emiratesRegRef, ...emiratesRegRest } = register('emiratesId')

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-emerald-50/30 to-slate-100">

      {/* Header */}
      <header className="uae-gradient shadow-xl">
        <div className="max-w-4xl mx-auto px-3 sm:px-4 py-3 sm:py-4">
          <div className="flex items-center gap-2 sm:gap-4">
            <div className="bg-white/10 rounded-xl p-2 sm:p-2.5 backdrop-blur-sm shrink-0">
              <div className="flex items-center gap-0.5 sm:gap-1">
                <div className="w-1.5 sm:w-2 h-6 sm:h-8 bg-[#00732F] rounded-sm"></div>
                <div className="w-1.5 sm:w-2 h-6 sm:h-8 bg-white rounded-sm"></div>
                <div className="w-1.5 sm:w-2 h-6 sm:h-8 bg-[#FF0000] rounded-sm"></div>
                <div className="w-1 h-6 sm:h-8 bg-[#000000] rounded-sm ml-0.5"></div>
              </div>
            </div>
            <div className="min-w-0">
              <h1 className="text-white font-bold text-base sm:text-xl leading-tight truncate">Federal Customs Authority</h1>
              <p className="text-emerald-100 text-[10px] sm:text-xs font-medium tracking-wide uppercase truncate">هيئة الجمارك الاتحادية — UAE</p>
            </div>
            <div className="ml-auto flex items-center gap-1.5 bg-white/10 rounded-lg px-2 sm:px-3 py-1 sm:py-1.5 shrink-0">
              <Lock className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-200" />
              <span className="text-emerald-100 text-[10px] sm:text-xs font-medium hidden xs:inline">Secure</span>
              <span className="text-emerald-100 text-[10px] sm:text-xs font-medium hidden sm:inline"> Payment</span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-3 sm:px-4 py-5 sm:py-8">

        {/* Title */}
        <div className="mb-5 sm:mb-8 text-center">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-800">Customs Liability Payment</h2>
          <p className="text-gray-500 mt-1 text-sm sm:text-base">Official payment portal for customs liability settlement</p>
          <div className="inline-flex items-center gap-2 mt-3 bg-amber-50 border border-amber-200 rounded-full px-3 sm:px-4 py-1.5">
            <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse shrink-0"></div>
            <span className="text-amber-700 text-sm font-semibold">Payment Amount: AED 5.00</span>
          </div>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center gap-2 sm:gap-3 mb-5 sm:mb-8">
          <div className={cn(
            "flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-all whitespace-nowrap",
            step === 'details' ? 'bg-emerald-700 text-white shadow-md' : 'bg-emerald-100 text-emerald-700'
          )}>
            {step === 'payment' ? <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" /> : <User className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />}
            <span className="hidden xs:inline">Personal</span>
            <span className="hidden sm:inline"> Details</span>
            <span className="xs:hidden">Info</span>
          </div>
          <div className="flex-1 h-0.5 bg-emerald-200 rounded"></div>
          <div className={cn(
            "flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-all whitespace-nowrap",
            step === 'payment' ? 'bg-emerald-700 text-white shadow-md' : 'bg-gray-100 text-gray-400'
          )}>
            <CreditCard className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="hidden xs:inline">Card</span>
            <span className="hidden sm:inline"> Payment</span>
            <span className="xs:hidden">Pay</span>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          {/* Step 1: Personal Details */}
          {step === 'details' && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 sm:p-6 animate-slide-up">
              <div className="flex items-center gap-3 mb-5 pb-4 border-b border-gray-100">
                <div className="bg-emerald-50 p-2 rounded-lg shrink-0">
                  <User className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-700" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800 text-sm sm:text-base">Personal & Liability Information</h3>
                  <p className="text-gray-400 text-xs">All fields are required</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name (as per Emirates ID)</label>
                  <input
                    data-testid="input-fullname"
                    {...register('fullName')}
                    placeholder="Mohammed Al Mansouri"
                    className={cn("w-full px-3 sm:px-4 py-3 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all", errors.fullName ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-gray-50 focus:bg-white')}
                  />
                  {errors.fullName && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3 shrink-0" />{errors.fullName.message}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Emirates ID
                    <span className="text-gray-400 font-normal text-xs ml-1 block sm:inline">(digits only, dashes auto-added)</span>
                  </label>
                  <input
                    data-testid="input-emirates-id"
                    {...emiratesRegRest}
                    ref={(el) => { emiratesRegRef(el); emiratesIdRef.current = el }}
                    onChange={handleEmiratesIdInput}
                    onBlur={handleEmiratesIdBlur}
                    placeholder="784199012345671"
                    maxLength={15}
                    inputMode="numeric"
                    className={cn("w-full px-3 sm:px-4 py-3 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all font-mono", errors.emiratesId ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-gray-50 focus:bg-white')}
                  />
                  {errors.emiratesId && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3 shrink-0" />{errors.emiratesId.message}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">UAE Mobile Number</label>
                  <input
                    data-testid="input-phone"
                    {...register('phone')}
                    placeholder="+971 50 123 4567"
                    inputMode="tel"
                    className={cn("w-full px-3 sm:px-4 py-3 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all", errors.phone ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-gray-50 focus:bg-white')}
                  />
                  {errors.phone && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3 shrink-0" />{errors.phone.message}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Liability Type</label>
                  <select
                    data-testid="select-liability-type"
                    {...register('liabilityType')}
                    className={cn("w-full px-3 sm:px-4 py-3 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all", errors.liabilityType ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-gray-50 focus:bg-white')}
                  >
                    {LIABILITY_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                  {errors.liabilityType && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3 shrink-0" />{errors.liabilityType.message}</p>}
                </div>
              </div>

              <div className="mt-5 flex justify-end">
                <button
                  data-testid="button-next-step"
                  type="button"
                  onClick={handleNextStep}
                  className="w-full sm:w-auto bg-emerald-700 hover:bg-emerald-800 text-white font-semibold px-6 sm:px-8 py-3 rounded-xl transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2"
                >
                  Continue to Payment
                  <CreditCard className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Card Payment */}
          {step === 'payment' && (
            <div className="space-y-4 sm:space-y-5 animate-slide-up">
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 sm:p-6">
                <div className="flex items-center gap-3 mb-5 pb-4 border-b border-gray-100">
                  <div className="bg-emerald-50 p-2 rounded-lg shrink-0">
                    <CreditCard className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-700" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-semibold text-gray-800 text-sm sm:text-base">Card Payment Details</h3>
                    <p className="text-gray-400 text-xs">Secured with 256-bit SSL encryption</p>
                  </div>
                  <div className="ml-auto flex items-center gap-1.5 shrink-0">
                    <div className="bg-blue-600 text-white text-xs font-bold px-1.5 py-0.5 rounded">VISA</div>
                    <div className="flex">
                      <div className="w-4 h-4 sm:w-5 sm:h-5 bg-red-500 rounded-full opacity-90"></div>
                      <div className="w-4 h-4 sm:w-5 sm:h-5 bg-amber-500 rounded-full opacity-90 -ml-2"></div>
                    </div>
                  </div>
                </div>

                {/* Card Preview */}
                <div className="bg-gradient-to-br from-emerald-800 to-emerald-950 rounded-xl p-4 sm:p-5 mb-5 text-white relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 sm:w-32 h-24 sm:h-32 bg-white/5 rounded-full -translate-y-8 translate-x-8"></div>
                  <div className="absolute bottom-0 left-0 w-20 sm:w-24 h-20 sm:h-24 bg-white/5 rounded-full translate-y-6 -translate-x-6"></div>
                  <div className="text-[10px] sm:text-xs text-emerald-300 font-medium mb-2 sm:mb-3 uppercase tracking-widest truncate">Customs Liability — Federal Customs Authority UAE</div>
                  <div className="card-input text-base sm:text-xl font-medium tracking-widest mb-3 sm:mb-4 text-emerald-100 truncate">
                    {getValues('cardNumber') || '**** **** **** ****'}
                  </div>
                  <div className="flex justify-between items-end gap-2">
                    <div className="min-w-0">
                      <div className="text-emerald-400 text-[10px] sm:text-xs mb-0.5">Card Holder</div>
                      <div className="font-medium text-xs sm:text-sm truncate">{getValues('cardHolder') || 'YOUR NAME'}</div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-emerald-400 text-[10px] sm:text-xs mb-0.5">Expires</div>
                      <div className="font-medium text-xs sm:text-sm">{getValues('cardExpiry') || 'MM/YY'}</div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-xl sm:text-2xl font-bold text-amber-400">AED 5</div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Cardholder Name</label>
                    <input
                      data-testid="input-card-holder"
                      {...register('cardHolder')}
                      placeholder="As printed on card"
                      autoComplete="cc-name"
                      className={cn("w-full px-3 sm:px-4 py-3 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all uppercase", errors.cardHolder ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-gray-50 focus:bg-white')}
                    />
                    {errors.cardHolder && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3 shrink-0" />{errors.cardHolder.message}</p>}
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Card Number</label>
                    <div className="relative">
                      <input
                        data-testid="input-card-number"
                        {...register('cardNumber')}
                        onChange={handleCardNumberChange}
                        placeholder="1234 5678 9012 3456"
                        maxLength={19}
                        inputMode="numeric"
                        autoComplete="cc-number"
                        className={cn("w-full px-3 sm:px-4 py-3 rounded-lg border text-sm card-input focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all", errors.cardNumber ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-gray-50 focus:bg-white')}
                      />
                      <div className="absolute right-3 top-1/2 -translate-y-1/2">
                        {cardType === 'visa' && <span className="bg-blue-600 text-white text-xs font-bold px-1.5 py-0.5 rounded">VISA</span>}
                        {cardType === 'mastercard' && <div className="flex"><div className="w-4 h-4 bg-red-500 rounded-full opacity-90"></div><div className="w-4 h-4 bg-amber-500 rounded-full opacity-90 -ml-2"></div></div>}
                      </div>
                    </div>
                    {errors.cardNumber && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3 shrink-0" />{errors.cardNumber.message}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Expiry Date</label>
                    <input
                      data-testid="input-card-expiry"
                      {...register('cardExpiry')}
                      onChange={handleExpiryChange}
                      placeholder="MM/YY"
                      maxLength={5}
                      inputMode="numeric"
                      autoComplete="cc-exp"
                      className={cn("w-full px-3 sm:px-4 py-3 rounded-lg border text-sm card-input focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all", errors.cardExpiry ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-gray-50 focus:bg-white')}
                    />
                    {errors.cardExpiry && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3 shrink-0" />{errors.cardExpiry.message}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">CVV / Security Code</label>
                    <input
                      data-testid="input-card-cvv"
                      {...register('cardCvv')}
                      placeholder="123"
                      maxLength={4}
                      type="password"
                      inputMode="numeric"
                      autoComplete="cc-csc"
                      className={cn("w-full px-3 sm:px-4 py-3 rounded-lg border text-sm card-input focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all", errors.cardCvv ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-gray-50 focus:bg-white')}
                    />
                    {errors.cardCvv && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3 shrink-0" />{errors.cardCvv.message}</p>}
                  </div>
                </div>
              </div>

              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 sm:p-4 flex items-start gap-3">
                <Shield className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-700 shrink-0 mt-0.5" />
                <div className="text-xs sm:text-sm text-emerald-800">
                  <span className="font-semibold">Secure Payment Guarantee — </span>
                  Your payment is protected by Federal Customs Authority UAE security standards.
                </div>
              </div>

              {/* Order Summary */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 sm:p-5">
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
                  <span className="text-lg sm:text-xl text-emerald-700">AED 5.00</span>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  data-testid="button-back"
                  type="button"
                  onClick={() => setStep('details')}
                  className="px-4 sm:px-6 py-3 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 font-medium transition-all text-sm shrink-0"
                >
                  Back
                </button>
                <button
                  data-testid="button-pay"
                  type="submit"
                  disabled={isProcessing}
                  className="flex-1 bg-emerald-700 hover:bg-emerald-800 disabled:bg-emerald-400 text-white font-bold py-3 rounded-xl transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 text-sm sm:text-base"
                >
                  {isProcessing ? (
                    <>
                      <div className="w-4 h-4 sm:w-5 sm:h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      <span>Processing...</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4 shrink-0" />
                      Pay AED 5.00 Securely
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </form>

        <footer className="mt-8 sm:mt-10 text-center px-2">
          <div className="flex flex-wrap items-center justify-center gap-1.5 text-gray-400 text-xs">
            <Building2 className="w-3.5 h-3.5 shrink-0" />
            <span>Federal Customs Authority — Government of United Arab Emirates</span>
            <Shield className="w-3.5 h-3.5 shrink-0" />
          </div>
          <p className="text-gray-400 text-xs mt-1">PO Box 3360, Abu Dhabi, UAE | +971 4 317 0000</p>
          <a href="/admin" className="text-gray-300 text-xs mt-2 inline-block hover:text-gray-400 transition-colors">Admin Portal</a>
        </footer>
      </div>
    </div>
  )
}
