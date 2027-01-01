# 13. Pruebas de Carga Controladas (Locales)

Ejecución real contra servidor HTTP local (`bootstrap(0)` en `apps/api/src/main.ts`, `ENFORCE_STRICT_SESSION_AUTH=true`, `RATE_LIMIT_MAX_PER_MIN=2000`) alternando `GET /health` y `GET /api/v1/legal/documents`:

| Concurrencia | Solicitudes | Exitosas (`200`) | Errores | Throughput (`req/s`) | `p50` (ms) | `p95` (ms) | `p99` (ms) | RSS (MB) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `1` | `50` | `50` | `0` | `499.3` | `0.67` | `1.65` | `61.89` | `113.2` |
| `10` | `200` | `200` | `0` | `1,796.5` | `4.95` | `8.91` | `11.97` | `117.5` |
| `25` | `500` | `500` | `0` | `2,476.6` | `8.80` | `18.41` | `26.85` | `131.4` |

- **Límites honestos:** Esta prueba mide exclusivamente el servidor Node.js local en memoria; **no representa capacidad con PostgreSQL/Redis en red ni tráfico WebRTC real**.
