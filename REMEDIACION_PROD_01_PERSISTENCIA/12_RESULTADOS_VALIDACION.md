# 12 — Resultados de Validación

| Prueba / Verificación | Resultado Real Medido | Comparación vs Línea Base (`1883/1883`) |
| :--- | :--- | :--- |
| **Pruebas focalizadas DB (`prod01-persistence-integration.test.ts` + `database-infra` + `postgres-repository`)** | **`16/16 PASS`** (`253.2649ms`) | `+4` pruebas nuevas de integración/fallos (`PASS`) |
| **Suite Node.js completa (`npm test`)** | **`1887/1887 PASS`** en **`158` suites** (`0` fallos, `0` omitidas, `25282.4888ms`) | `+4` pruebas y `+1` suite sin regresiones |
| **Microservicio Python AI (`unittest`)** | **`5/5 OK`** (`0.503s`) | Idéntico (`5/5`) |
| **Paridad HTML (`index.html === platform_showcase.html`)** | **`True`** | Idéntico (`True`) |
| **Conexión viva PostgreSQL 16 / Redis 7 / `pg_restore`** | **`BLOCKED`** (`psql`/`pg_dump`/`pg_restore`/`redis-cli`/`docker`/`gcloud` ausentes) | Sin cambio (bloqueo externo de host/infra) |
