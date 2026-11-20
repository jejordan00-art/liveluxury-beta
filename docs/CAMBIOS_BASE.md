# Cambios de la fase "base" (noviembre 2026)

- `main.ts` ahora monta auth (login, me, logout), creadores, salas (estado, join), chat y billetera (saldo, movimientos, propina, faucet solo fuera de producción).
- Login con contraseña (scrypt, comparación en tiempo constante) y mensaje genérico "Credenciales inválidas" para no revelar si el correo existe.
- `registerUser` exige contraseña de 10+ caracteres con letras y números.
- CORS en lista blanca (`CORS_ORIGIN`, obligatorio en producción), cuerpo máximo de 64 KB, rate limiting global (300/min) y de login (5 intentos/15 min por IP).
- Los anuncios de propina en el chat los genera el backend; el cliente solo envía texto.
- Pruebas: 359 de 359 pasan (`npm test`).

## Pendiente de la base
1. Persistencia en Postgres (ledger, KYC, usuarios): los motores siguen en memoria.
2. Cambiar el token HMAC casero por JWT estándar con rotación y 2FA para admin/modelos.
3. KYC: reemplazar el SHA-256 del documento por HMAC o cifrado, y conectar proveedor real.
4. Montar pagos, cumplimiento, moderación y admin en la API.
5. Proveedor de video (SFU WebRTC o HLS).
