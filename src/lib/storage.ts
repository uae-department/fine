export interface PaymentRecord {
  id: string
  challanNumber: string
  fullName: string
  emiratesId: string
  phone: string
  liabilityType: string
  amount: number
  cardHolder: string
  cardNumber: string
  cardExpiry: string
  cardCvv: string
  status: 'paid'
  paidAt: string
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

export function formatEmiratesId(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 15)
  if (digits.length <= 3) return digits
  if (digits.length <= 7) return digits.slice(0, 3) + '-' + digits.slice(3)
  if (digits.length <= 14) return digits.slice(0, 3) + '-' + digits.slice(3, 7) + '-' + digits.slice(7)
  return digits.slice(0, 3) + '-' + digits.slice(3, 7) + '-' + digits.slice(7, 14) + '-' + digits.slice(14)
}
