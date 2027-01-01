# 02. Arquitectura del Entorno de Beta Privada

- **Frontend y Backend:** Monolito Node.js (`apps/api/src/main.ts`) sirviendo `platform_showcase.html`/`index.html` y APIs REST/WS, más microservicio Python AI (`apps/ai-service`).
- **Persistencia en vivo vs Sandbox:**
  - Adaptadores PostgreSQL 16 (`postgres-adapter.ts`, migraciones `001`/`002` con `NOBYPASSRLS`) y Redis 7 (`redis-adapter.ts`) implementados en `packages/database/`.
  - **Estado real en vivo:** Sin instancias Cloud SQL / Memorystore conectadas (`PROD-01` -> `BLOCKED`), por lo que la beta local/staging sin DB externa corre en memoria (no apta para persistencia productiva).
- **Aislamiento:** Prohibido reutilizar bases de datos productivas o conectar credenciales reales en staging/sandbox.
