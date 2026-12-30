# 04 — Variables de Entorno y Configuración SMTP / API (Sin Secretos)

| Variable | Uso | Dónde Almacenar |
|---|---|---|
| `EMAIL_PROVIDER` | `sandbox_noop` \| `ses` \| `mailgun` \| `sendgrid` \| `resend` | Env por entorno (`dev`/`staging`/`prod`) |
| `EMAIL_API_KEY` / `SMTP_PASS` | Credencial de API o SMTP | **Google Secret Manager** |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER` | Parámetros de transporte SMTP | Env / Secret Manager |
| `EMAIL_FROM_ADDRESS`, `EMAIL_FROM_NAME` | Remitente oficial configurado tras verificar dominio | Env |
| `EMAIL_WEBHOOK_SECRET` | Verificación `HMAC-SHA256` de webhooks | **Google Secret Manager** |
| `PLATFORM_BASE_URL` | Dominio oficial para enlaces de verificación/reset | Env por entorno |
| `EMAIL_SEND_MODE` | `sandbox` en dev/beta; `live` solo con aprobación | Env |
