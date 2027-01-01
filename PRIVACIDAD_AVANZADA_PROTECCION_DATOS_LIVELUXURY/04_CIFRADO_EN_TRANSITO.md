# 04. Cifrado en Tránsito

- **Navegador <-> Frontend/Backend:** Cabeceras `HSTS`, `CSP` y `Permissions-Policy` configuradas en `applySecurityHeaders` (`http-transport-helpers.ts`); cookies con `Secure` en `NODE_ENV=production|staging`.
- **Backend <-> PostgreSQL / Redis (`packages/database/db-config.ts`):**
  - `database-infra.test.ts` verifica `sslEnabled: true` en `staging`/`production`, `sslRejectUnauthorized: true` en `production` (no desactiva validación de certificados) y `tlsEnabled: true` para Redis en nube (`rediss://`).
- **Pendiente externo (`PROD-01`, `PROD-03`):** Validación de certificados y terminación TLS en Cloud Run, Cloud SQL, Memorystore y LiveKit SFU en vivo.
