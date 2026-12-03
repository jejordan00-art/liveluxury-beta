# FASE 120 — ARQUITECTURA DE PRODUCCIÓN Y CIERRE 101.0

- **Runtime Verificado:** `Node.js v24.14.1` (`npm 11.11.0`, `type: module`, ejecución `--experimental-strip-types`) + servicio Python IA (`apps/ai-service`).
- **Backend Monorepo SSOT:** Controladores HTTP unificados en `apps/api/src/main.ts` integrando Fases 0–120 sin duplicación de ledger, chat ni administración.
- **Frontend:** `platform_showcase.html` e `index.html` (paridad binaria 100%, Design System 2026 grafito/violeta, responsive `1440x900` y `390x844`).
- **Infraestructura Recomendada para Producción:** Contenedores Docker (`docker/docker-compose.yml`), PostgreSQL gestionado, Redis, almacenamiento privado de objetos para Media Vault, terminación TLS/HTTPS con soporte WSS y servidor media/WebRTC dedicado antes de habilitar emisión pública.
