# 07. Seguridad de Acceso e Invitaciones

Controles verificados en `controlled-beta-engine.ts`, `main.ts` y `private-beta-opening-sim.test.ts`:
- Emisión, listado y revocación de invitaciones (`/api/v1/controlled-beta/invitations*`) protegidos con `401` (anónimos) y `403` (`VIEWER`/no-admin) bajo `strictAuth`.
- Códigos criptográficos únicos (`BETA-<ROL>-<HEX>`), expiración a 7 días y uso único (`PENDING` -> `REDEEMED`).
- Imposibilidad de cambiar rol o crear cuentas `ADMIN`/`SUPER_ADMIN` mediante invitación (`403`).
- Vinculación estricta al correo invitado (`INVITE_EMAIL_MISMATCH`) y sin omisión de mayoría de edad 18+ ni de KYC (`kycVerified: false`).
- Rate limiting HTTP global activo (`RATE_LIMIT_MAX_PER_MIN`).
