# Seguridad y Autenticidad de Webhooks de Pago

- Verificación criptográfica en tiempo constante (`crypto.timingSafeEqual`) con HMAC-SHA256 (`verifyProviderWebhookSignature`).
- Webhooks con firma inválida son rechazados con `403 WEBHOOK_SIGNATURE_INVALID` y auditados.
