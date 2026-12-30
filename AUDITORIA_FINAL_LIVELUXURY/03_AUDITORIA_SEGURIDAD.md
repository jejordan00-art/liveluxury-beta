# 03_AUDITORIA_SEGURIDAD.md — Seguridad OWASP y Pentesting Controlado

**Fuente Detallada:** `PENTEST_SECURITY_REPORT.md`  
**Fecha:** 2026-12-30  

## Resumen de Vulnerabilidades Críticas/Altas Corregidas
1. **Cookie `HttpOnly` & Revocación en `/logout` (`CRÍTICO` → CERRADO):** `main.ts` valida `platform_session` y `/logout` revoca el token en `AuthService`.
2. **Escalamiento y Spoofing de Roles (`CRÍTICO` → CERRADO):** Bloqueado auto-registro `ADMIN` en `/api/v1/users/register`, `?role=ADMIN/SUPER_ADMIN` bajo `ENFORCE_STRICT_SESSION_AUTH=true` en `external-beta-128`, `global-admin`, `media-vault`, `communication-ops`, `customer-support` y `/ws/chat-ops`.
3. **IDOR / BOLA (`CRÍTICO` → CERRADO):** Bloqueados accesos ajenos en `/users/dashboard` (con enmascaramiento de email), `/studios/overview`, `/communication/inbox`, `/media-vault/purchased-library` y `StudiosController` (`FORBIDDEN_CROSS_STUDIO_ACCESS`).
4. **Cabeceras OWASP & CORS (`ALTO` → CERRADO):** Añadidos `HSTS`, `Permissions-Policy`, `CSP` (`frame-ancestors 'self'; object-src 'none'; base-uri 'self'`), `Cache-Control: no-store, private` en JSON API y CORS sin `*` en `staging`/`production`.
5. **Contenedor & Secretos en Producción (`ALTO` → CERRADO):** `Dockerfile` con `USER node`, `HEALTHCHECK`, `.dockerignore` y rechazo de claves de respaldo en `AiServiceClient` / `SumsubVeriffAdapter` bajo `NODE_ENV=production`.

## Pendientes de Seguridad
- Conectar PostgreSQL + Redis para persistencia de `revokedTokens` y sesiones distribuidas (`ALTO`).
- Integrar `semgrep`, `trivy` y `OWASP ZAP` en CI/CD (ausentes en workstation local).
