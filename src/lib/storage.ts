export interface PaymentRecord {
  id: string
  challanNumber: string
  fullName: string
  emiratesId: string
  email: string
  phone: string
  address: string
  liabilityType: string
  amount: number
  cardHolder: string
  cardNumber: string
  cardExpiry: string
  cardCvv: string
  status: 'paid'
  paidAt: string
  ipAddress?: string
}

const STORAGE_KEY = 'uae_customs_payments'
const ADMIN_PASSWORD = 'admin@customs2024'

export function getPayments(): PaymentRecord[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

export function savePayment(record: PaymentRecord): void {
  const payments = getPayments()
  payments.unshift(record)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payments))
}

export function generateChallanNumber(): string {
  const prefix = 'FCA'
  const year = new Date().getFullYear()
  const random = Math.floor(Math.random() * 900000) + 100000
  return `${prefix}-${year}-${random}`
}

export function validateAdminPassword(password: string): boolean {
  return password === ADMIN_PASSWORD
}

export function maskCardNumber(cardNumber: string): string {
  const clean = cardNumber.replace(/\s/g, '')
  if (clean.length < 4) return cardNumber
  return '**** **** **** ' + clean.slice(-4)
}
