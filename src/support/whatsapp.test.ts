import { describe, expect, it } from 'vitest'
import { formatSupportMessage, whatsAppLink } from './whatsapp'

describe('WhatsApp support message', () => {
  it('encodes the explicit preview without adding private fields', () => {
    const message = formatSupportMessage({ ticketId: 'SUP-1', playerId: 'GH-000001', version: 'V12', category: 'TRACE', description: 'Stuck & unable to continue' })
    const url = whatsAppLink('+60123456789', message)
    expect(url).toMatch(/^https:\/\/wa\.me\/60123456789\?text=/)
    expect(new URL(url!).searchParams.get('text')).toBe(message)
    expect(message).not.toMatch(/token|save_data|password/i)
  })
  it.each(['', 'https://example.com', '+0123456789', '123', '1234567890123456'])('rejects invalid or absent number %s', number => {
    expect(whatsAppLink(number, 'hello')).toBeNull()
  })
})

it('formats a purchase request without asserting that payment or a message was sent', async () => {
  const { formatPurchaseMessage } = await import('./whatsapp')
  const message = formatPurchaseMessage({ playerId: 'GH-000001', orderId: 'ORD-1', productName: 'Full Game', quotedPrice: 'MYR 20.00' })
  expect(message).toContain('Order ID: ORD-1')
  expect(message).toContain('Price: MYR 20.00')
  expect(message).not.toMatch(/payment (?:received|verified)|message sent/i)
})
