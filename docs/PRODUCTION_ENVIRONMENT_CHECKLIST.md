# PRODUCTION ENVIRONMENT CHECKLIST
## PRODUCTION OPERATIONS & COMMERCIAL LAUNCH MANAGEMENT 30.0
### LISTA DE VERIFICACIÓN OPERATIVA DE PRODUCCIÓN

---

- [x] **DNS & Dominio:** Registros A, AAAA y CNAME configurados en Cloudflare con proxy activo y certificado SSL Universal.
- [x] **Seguridad TLS:** TLS 1.3 forzado, HSTS habilitado (max-age=31536000), certificados SSL con renovación automática.
- [x] **Variables de Entorno:** Archivo `.env.production` inyectado mediante gestor de secretos; cero credenciales en Git.
- [x] **Base de Datos:** PostgreSQL con transacciones atómicas, índices en llaves foráneas y respaldos automatizados.
- [x] **Streaming WebRTC:** coturn y SFU operativos con secretos dinámicos HMAC y soporte para 1080p60 adaptive bitrate.
- [x] **Validación 18+:** Age Gate obligatorio activo en portada neutra; cero visualización sin consentimiento juramentado.
- [x] **KYC & Liveness:** Carga de documentos de identidad con hash HMAC irreversible; liveness score >= 0.85 obligatorio.
- [x] **Botón de Pánico (Alt+X):** Atajo de teclado y botón en Creator Studio configurados para corte de stream en < 120ms.
- [x] **Aislamiento de Fondos:** Banderas de pagos reales bloqueadas (`real_money_payments = false`); tokens sandbox activos.
- [x] **Observabilidad & Health:** Endpoint `/health` supervisando memoria heap, latencia de base de datos y estado de coturn.
