/** Public diagnostic fields only; never include credentials or a serialized save. */
export interface SupportMessage {
  ticketId: string
  playerId: string
  playerName?: string
  chapter?: number
  scene?: number
  version: string
  category: string
  description: string
}

export function formatSupportMessage(report: SupportMessage): string {
  return [
    'Hello TheArchive Admin.', '', `Support Ticket: ${report.ticketId}`,
    `Player ID: ${report.playerId}`, `Player Name: ${report.playerName?.trim() || 'Unknown'}`,
    `Chapter: ${report.chapter ?? 'Unknown'}`, `Scene: ${report.scene ?? 'Unknown'}`,
    `Game Version: ${report.version}`, '', `Issue: ${report.category}`, '',
    'Description:', report.description, '', 'Please assist me. Thank you!',
  ].join('\n')
}

/** Accept only a configured international number, never an arbitrary redirect URL. */
export function whatsAppLink(internationalNumber: string, message: string): string | null {
  const number = internationalNumber.trim().replace(/^\+/, '')
  if (!/^[1-9]\d{7,14}$/.test(number)) return null
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`
}

export interface PurchaseMessage {
  playerName?: string
  playerId: string
  orderId: string
  productName: string
  quotedPrice: string
}

export function formatPurchaseMessage(order: PurchaseMessage): string {
  return [
    'Hello Admin! I would like to purchase a product for TheArchive.', '',
    `Player Name: ${order.playerName?.trim() || 'Unknown'}`,
    `Player ID: ${order.playerId}`, `Order ID: ${order.orderId}`,
    `Product: ${order.productName}`, `Price: ${order.quotedPrice}`, '',
    'Please provide the payment instructions. Thank you!',
  ].join('\n')
}
