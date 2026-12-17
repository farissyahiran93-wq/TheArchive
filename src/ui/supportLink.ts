export function supportLink(number: string, message: string): string | null {
  const digits = number.trim().replace(/^\+/, '')
  return /^[1-9]\d{7,14}$/.test(digits) ? `https://wa.me/${digits}?text=${encodeURIComponent(message)}` : null
}
