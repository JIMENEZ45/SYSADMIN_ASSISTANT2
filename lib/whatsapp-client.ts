export function maskNumber(number: string): string {
  const digits = number.replace(/[^\d]/g, '')
  if (digits.length <= 6) return `${digits.slice(0, 2)}****`
  return `${digits.slice(0, 2)}${'*'.repeat(digits.length - 6)}${digits.slice(-4)}`
}
