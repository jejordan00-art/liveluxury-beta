# 03. Remediaciones P0

- **`SEC-02` (Autenticación estricta y secretos):** Ya estaba `VERIFIED` (`auth-http-security.test.ts` `8/8` PASS); no se modificó para evitar regresiones.
- **`PROD-01` (Cloud SQL PostgreSQL 16, Redis 7 y backups en vivo):** **BLOCKED**. No existe acceso CLI/red a GCP ni autorización presupuestaria en este entorno; se conservan intactos los adaptadores (`postgres-adapter.ts`, `redis-adapter.ts`) y migraciones (`001`, `002`).
- **`PROD-02` (Pasarelas comerciales CCBill/Segpay):** **BLOCKED**. Prohibido activar pagos reales (`REAL_PAYMENTS_ENABLED=false`, `PAYMENT_MODE=sandbox`); sin underwriting ni credenciales productivas.
- **`COMP-01..04` (Entidad legal, DPO, aprobación jurídica y retención):** **BLOCKED**. Requieren constitución legal y revisión por abogados; prohibido inventar razón social o aprobaciones.
