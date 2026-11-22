# Master API Contracts & Specifications 31.0

## Resumen de Rutas Principales
- `GET /health` — Verificación de salud y componentes del sistema.
- `POST /api/v1/auth/login` — Autenticación y emisión de JWT RBAC.
- `GET /api/v1/ledger/balance` — Consulta atómica de saldo en billetera.
- `POST /api/v1/compliance/age-region` — Validación estricta de edad 18+ y geobloqueo.
- `GET /api/v1/master-consolidation/overview` — Resumen ejecutivo de la consolidación de 49 fases.
- `GET /api/v1/master-consolidation/phases-matrix` — Catálogo maestro de las 49 fases.
- `GET /api/v1/master-consolidation/canonical-services` — Listado de servicios canónicos SSOT.
- `GET /api/v1/master-consolidation/duplicates` — Registro de duplicaciones resueltas de manera no destructiva.
- `GET /api/v1/master-consolidation/dependency-graph` — Grafo global de dependencias (DAG).
- `GET /api/v1/master-consolidation/ai-gates` — 5 niveles de gobernanza y compuertas de IA.
- `POST /api/v1/master-consolidation/ai-gates/evaluate` — Evaluación de permisos para acciones de agentes IA.
- `POST /api/v1/master-consolidation/workflows/execute` — Ejecución y certificación de los 7 Flujos Maestros.
- `GET /api/v1/master-consolidation/quality-gate` — Calificación 100/100 del Quality Gate maestro.
