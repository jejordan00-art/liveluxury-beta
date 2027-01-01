# 06. Funcionalidades Habilitadas vs Bloqueadas para Beta Privada

| Funcionalidad | Estado en Beta Privada | Validación en Backend |
| --- | --- | --- |
| Registro cerrado por invitación | `READY` (`PRIVATE_BETA_INVITE_ONLY=true`) | `main.ts` (`POST /api/v1/auth/register`) |
| Perfiles, exploración, chat y soporte 12 categorías | `READY` (Sandbox) | Sesiones `HttpOnly` + RBAC/IDOR |
| Wallet, tokens y propinas sandbox | `READY` (Sandbox únicamente) | `PAYMENT_MODE=sandbox`, enteros exactos |
| Pagos reales, retiros reales, reembolsos reales | `BLOCKED` | `REAL_PAYMENTS_ENABLED=false` + falta `PROD-02` |
| Streaming WebRTC en vivo / LiveKit / coturn | `BLOCKED` | `BROADCAST_ENABLED=false` + falta `PROD-03` |
| KYC productivo Sumsub/Veriff y SMTP real | `BLOCKED` | Sandbox probado; faltan credenciales `PROD-03` |
| Herramientas administrativas y simulador VIP/faucet | Restringido a `ADMIN`/`SUPER_ADMIN` | `403 FORBIDDEN_ROLE` en backend + oculto en UI |
