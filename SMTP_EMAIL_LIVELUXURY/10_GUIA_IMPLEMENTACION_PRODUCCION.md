# 10 — Guía de Implementación para Producción

1. **Aprobación AUP y Alta de Proveedor:** Seleccionar proveedor compatible con contenido adulto transaccional (ej. Amazon SES o Mailgun/SendGrid con aprobación escrita).
2. **Dominio y DNS:** Verificar propiedad del dominio, publicar registros **SPF**, **DKIM**, **DMARC** y **MX/Return-Path** en un subdominio dedicado (`mail.<DOMINIO_OFICIAL>`), y validar propagación real.
3. **Secret Manager:** Cargar `EMAIL_API_KEY` / `SMTP_PASS` y `EMAIL_WEBHOOK_SECRET` en Google Secret Manager.
4. **Adaptador Real y Smoke Test:** Conectar una implementación real de `EmailProviderAdapter` (SMTP/HTTPS) y validar en staging con cuentas sintéticas autorizadas antes de cambiar `EMAIL_SEND_MODE=live`.
