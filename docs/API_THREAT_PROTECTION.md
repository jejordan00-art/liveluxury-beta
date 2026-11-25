# Protección de APIs contra Amenazas (OWASP API Top 10)

- Validación de tipos y rutas cerradas (`404 ROUTE_NOT_FOUND`).
- Verificación HMAC en webhooks financieros (Escenario 4 rechaza firmas falsificadas sin tocar el ledger).
- Validación de subida de archivos (`POST /api/v1/security-ops/uploads/validate`) bloqueando ejecutables y payloads > 25 MB.
