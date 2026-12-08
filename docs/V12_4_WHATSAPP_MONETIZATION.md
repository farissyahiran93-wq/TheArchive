# V12.4 — WhatsApp monetization

Status: not implemented or enabled. Manual WhatsApp purchases are the selected direction; an opened link is not evidence that a message was sent or payment was received. Product configuration, request records, verified payment approval, transactional grants and audit controls remain to be implemented after the V12.1 foundation. No gateway, price, number or payment credential has been configured. Full game, unlimited hearts and tester access require separate entitlements.

A standalone purchase message formatter exists in `src/support/whatsapp.ts`; it is not a purchase flow, does not create orders or process payments, and is not connected to the game.
