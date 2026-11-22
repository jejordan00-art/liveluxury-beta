# Database Schema & Data Integrity Audit 31.0

## 1. Esquema y Persistencia
La plataforma opera con un esquema híbrido de alto rendimiento en PostgreSQL para producción y SQLite atómico para entornos de desarrollo y pruebas.

- **Tablas Auditadas:**
  - `users`: Identidad, contraseñas hash (Argon2/bcrypt), roles RBAC y marcas de consentimiento 18+.
  - `wallets`: Billeteras con saldo en tokens y aislamiento estricto de cuentas.
  - `ledger_transactions`: Registro inmutable de doble partida contable (debe y haber).
  - `kyc_records`: Documentación de identidad firmada con HMAC-SHA256 y marcas de cumplimiento 2257.
  - `stream_sessions`: Registro de sesiones de transmisión, bitrate, calidades ABR y espectadores concurrentes.
  - `contracts`: Acuerdos legales entre creadores y estudios con hashes inmutables y cláusulas de revocación voluntaria.
  - `audit_logs`: Trazabilidad inmutable de acciones administrativas.
