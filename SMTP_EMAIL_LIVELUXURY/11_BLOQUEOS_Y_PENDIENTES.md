# 11 — Bloqueos y Pendientes (`BLOCKED`)

1. **`BLOCKED_PROVIDER_CONTRACT`:** No existe proveedor SMTP/API contratado ni aprobación AUP para LiveLuxury.
2. **`BLOCKED_DNS_VERIFICATION`:** No hay dominio verificado ni registros **SPF**, **DKIM** y **DMARC** publicados/comprobados en vivo.
3. **`BLOCKED_SECRET_MANAGER`:** Pendiente alta de `EMAIL_API_KEY` / `SMTP_PASS` y `EMAIL_WEBHOOK_SECRET` en Google Secret Manager para staging/producción.
4. **`BLOCKED_REAL_INBOX_TEST`:** Pendiente prueba de entregabilidad real (accepted vs delivered) tras superar los puntos 1–3.
