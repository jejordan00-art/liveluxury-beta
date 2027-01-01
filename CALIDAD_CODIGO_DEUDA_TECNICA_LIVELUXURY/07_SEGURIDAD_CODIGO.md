# 07. Seguridad y Calidad del Código

- **Patrones seguros verificados:**
  - Hash `scryptSync` + salt 16B + `timingSafeEqual` en `apps/api/src/auth/password.ts`.
  - Cookies `HttpOnly` + `SameSite=lax` + `Secure` en staging/prod.
  - Guardias fail-closed en `NODE_ENV=production` para secretos (`auth-engine.ts`, `ai-service-client.ts`, `kyc-orchestrator.ts`) y DB (`postgres-adapter.ts`).
  - Redacción de logs (`redactLogPayload`), sanitización de perfiles, consultas SQL parametrizadas en `postgres-repository.ts` y `NOBYPASSRLS` en `002_least_privilege_rls.sql`.
- **Escaneos externos pendientes:** Semgrep, Trivy y OWASP ZAP configurados en `.github/workflows/ci-release-pipeline.yml`, pendientes de corrida remota en GitHub Actions.
