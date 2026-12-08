# V12.5 — Player support

Status: not implemented. Structured support tickets, preview and explicit player action before opening a configurable WhatsApp link, and admin ticket handling remain outstanding. The support number is not configured. Do not send tokens, raw saves or full transcripts in support messages, and do not infer that a message has been sent from opening a link.

A standalone message formatter and `wa.me` link validator exist in `src/support/whatsapp.ts`, with no configured number and no UI or ticket creation. Opening a link must remain an explicit player action after a real ticket and preview are available.
