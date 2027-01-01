# 10 — Privacidad y Seguridad de Soporte

- **Aislamiento BOLA/IDOR:** `getTicket()` y `getAttachment()` validan titularidad (`requesterId`), pertenencia de estudio (`studioId`) o rol autorizado (`ADMIN`/`SUPER_ADMIN`; `MODERATOR` bloqueado en tickets financieros `403`).
- **Ocultación de notas internas:** `sanitizeForActor()` entrega `internalNotes: []` a `VIEWER`, `MODEL` y `STUDIO`.
- **Validación de entrada:** rechazo `400 INVALID_TICKET_INPUT` / `EMPTY_REPLY` / `INVALID_CLAIM_INPUT`.
