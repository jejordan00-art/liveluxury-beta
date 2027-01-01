# 01 — Inventario General de LiveLuxury Beta

**Fecha:** 2027-01-01  
**Repositorio:** `https://github.com/jejordan00-art/liveluxury-beta.git`  
**Rama evaluada:** `feat/cleanup-privacy-legal-rbac` (`63dc3de`, con `master` preservado en `cea3762`)  
**Versión candidata de referencia:** `RC-145-BETA-SANDBOX-1`

## 1. Arquitectura y Estructura Real del Monorepo

| Componente | Ruta / Ubicación | Tecnología | Estado Técnico Verificado |
| :--- | :--- | :--- | :--- |
| **Backend API** | `apps/api/src/main.ts` (`13,921` líneas) + `144` subdirectorios | Node.js TypeScript (`--experimental-strip-types`, 0 deps npm externas) | `PASS` (1883/1883 pruebas Node.js en 157 suites) |
| **Frontend Web** | `platform_showcase.html` e `index.html` (`51,838` líneas, paridad `True`) | HTML5 / CSS3 / JS Vanilla SPA + PWA | `PASS` (0 errores JS, 0 overflow en 6 resoluciones) |
| **Microservicio AI** | `apps/ai-service/` (`requirements.txt`, `tests/test_api.py`) | Python FastAPI/Starlette + Uvicorn | `PASS` (5/5 `unittest` en `0.326s`) |
| **Paquetes Compartidos** | `packages/database/`, `packages/` (`4` paquetes), `src/core/` | TypeScript + SQL (`schema.sql`, `001`, `002` reversibles) | `PASS` (código y adaptadores; DB viva `BLOCKED`) |
| **CI/CD y Despliegue** | `.github/workflows/ci-release-pipeline.yml`, `render.yaml`, `Dockerfile`, `.dockerignore` | GitHub Actions, Docker, Render | `PASS` local (`render.yaml` seguro); corrida remota `BLOCKED` |
| **Runner Soak / Scripts** | `scripts/soak-test-72h-runner.mjs` | Node.js | `PASS` sonda corta; 72h reales `NOT_EXECUTED` |

## 2. Inventario de Código Base Medido

- **Archivos TypeScript (`src/`, `apps/`, `packages/`):** `502` archivos `.ts` (`235` archivos `.test.ts`).
- **Base de datos SQL declarada:** `26` tablas en `schema.sql` + migraciones reversibles `001_roles_indexes_rls.sql` y `002_least_privilege_rls.sql`.
- **Carpetas de auditoría histórica consolidadas:** `AUDITORIA_FINAL_LIVELUXURY/` (Prompt 13) hasta `PREPARACION_OPERATIVA_LIVELUXURY/` (Prompt 39), conservadas íntegras sin sobrescritura.

## 3. Banderas Obligatorias de Protección (`render.yaml`)

Verificadas intactas en `render.yaml`:
- `NODE_ENV=staging`
- `ENFORCE_STRICT_SESSION_AUTH="true"`
- `REAL_PAYMENTS_ENABLED="false"`
- `PAYMENT_MODE="sandbox"`
- `BROADCAST_ENABLED="false"`
- `RATE_LIMIT_MAX_PER_MIN="300"`
- `APP_SECRET` y `JWT_SECRET` con `generateValue: true`
