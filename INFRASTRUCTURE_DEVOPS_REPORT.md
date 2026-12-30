# INFRASTRUCTURE_DEVOPS_REPORT.md — Auditoría de Infraestructura, DevOps y Continuidad de LiveLuxury

**Fecha:** 2026-12-30  
**URL de Referencia:** `https://liveluxury-beta-81435484397.us-east1.run.app/#room`  
**Alcance:** Contenedores (`Dockerfile`, `.dockerignore`), `render.yaml`, `docker/docker-compose.yml`, `.github/workflows/*`, variables de entorno/secretos, CI/CD, tolerancia a fallos y continuidad.

---

## 1. Arquitectura Actual y Comunicación de Componentes

```mermaid
flowchart LR
  U["Usuario Web / Móvil (HTTPS)"] --> CR["Cloud Run / Render Web (Node 24, :8080)"]
  CR --> FE["SPA Estática Cacheada (index.html / platform_showcase.html)"]
  CR --> API["17 Controladores REST + Auth HMAC/Cookie HttpOnly"]
  CR --> WS["WebSocket /ws/chat-ops (Upgrade RFC-6455)"]
  CR -. "Opcional por entorno" .-> PG["PostgreSQL 16 (packages/database/schema.sql)"]
  CR -. "Opcional por entorno" .-> RD["Redis 7 (Rate Limit / Sesiones)"]
  CR -. "Interno / Lab" .-> AI["Python FastAPI AI Service (apps/ai-service)"]
```

- **Nota de Entorno Local vs. Cloud:** En la estación de trabajo actual `gcloud` y `docker` CLI **no están instalados**, por lo que la inspección directa de revisiones Cloud Run, IAM de GCP, Secret Manager, Cloud Logging y Cloud SQL queda marcada como **`BLOCKED` (requiere acceso del propietario en GCP Console / `gcloud`)**.

---

## 2. Hallazgos Críticos/Altos Detectados y Corregidos

1. **ALTO — Contenedor ejecutando como `root` y sin `HEALTHCHECK` (`Dockerfile`):**
   - **Antes:** `Dockerfile` (`node:24-slim`) copiaba archivos y ejecutaba `node` como `root`, sin `HEALTHCHECK` y sin `ENFORCE_STRICT_SESSION_AUTH=true`.
   - **Corrección:** Actualizado a `COPY --chown=node:node`, `USER node`, `ENV ENFORCE_STRICT_SESSION_AUTH=true`, `ENV PAYMENT_MODE=sandbox` y `HEALTHCHECK` nativo contra `127.0.0.1:${PORT}/health`.
2. **ALTO — Ausencia de `.dockerignore`:**
   - **Antes:** No existía `.dockerignore`, exponiendo contexto innecesario (`.git`, `.env`, `.venv`, `*.md`, `android/`) en builds Docker.
   - **Corrección:** Creado [.dockerignore](.dockerignore) excluyendo secretos, artefactos, `.git` y entornos virtuales.
3. **ALTO — `ENFORCE_STRICT_SESSION_AUTH` ausente en `render.yaml`:**
   - **Corrección:** Añadido `ENFORCE_STRICT_SESSION_AUTH: "true"` en [render.yaml](render.yaml) para que staging externo aplique autenticación estricta en todos los controladores.
4. **Secretos en Repositorio:** Escaneo `git ls-files` confirmó **`0`** archivos `.env`, `.pem`, `.key`, `.keystore` o `.jks` versionados.

---

## 3. Estado de CI/CD, Backups, RPO/RTO y Pruebas

- **CI/CD (`.github/workflows/ci-release-pipeline.yml`):**
  - Verifica paridad binaria `cmp -s platform_showcase.html index.html`, ejecuta `npm test` (0 skipped) y `unittest` en `apps/ai-service/tests`, genera archivo inmutable + SHA-256 y bloquea despliegues a `production` mediante `production-gate` (`workflow_dispatch` con aprobación humana).
- **Backups / Restauración / RPO & RTO:**
  - En modo staging efímero (sin PostgreSQL administrado conectado), el almacenamiento es en memoria (`RPO` = pérdida total al reiniciar revisión).
  - En arquitectura objetivo con PostgreSQL 16 + WAL / Cloud SQL: `RPO <= 5 min` (PITR), `RTO <= 15 min`. **Prueba real de restauración Cloud SQL: `BLOCKED`** por falta de instancia PostgreSQL/GCP activa en este host.

### Matriz de Pruebas de Infraestructura
| Prueba | Resultado | Estado |
|---|---|---|
| **Reinicio y Recuperación `/health` (`bootstrap(0)` x2)** | `boot1: 200 ok:true`, `boot2: 200 ok:true` | **PASS** |
| **Escaneo de Secretos Trackeados en Git** | `0` archivos sensibles versionados | **PASS** |
| **Regresión Completa Node.js (`npm test`)** | `1848/1848` **PASS** en `147` suites (`32.80s`) | **PASS** |
| **Inspección Live GCP Cloud Run / IAM / Secret Manager / Cloud SQL** | `gcloud` / `docker` no instalados localmente | **BLOCKED** |
| **Restauración Controlada de Backup PostgreSQL** | Sin instancia PostgreSQL/Cloud SQL activa en el host | **BLOCKED** |

---

## 4. Recomendaciones Priorizadas

1. Verificar en GCP Console (`us-east1`) que Cloud Run `liveluxury-beta` use una Service Account dedicada de mínimo privilegio, secretos en **Secret Manager** (`APP_SECRET`, `JWT_SECRET`) y `min-instances >= 1` si se busca evitar *cold starts*.
2. Conectar PostgreSQL administrado (`packages/database/schema.sql`) con backups automáticos diarios + PITR y ejecutar una prueba real de restauración aislada antes de abrir beta persistente.
3. Configurar alertas en Cloud Monitoring sobre tasa `5xx > 1%`, latencia `p95 > 800 ms` y fallos de `/health`.
