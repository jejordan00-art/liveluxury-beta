# 10. Pruebas de Carga y Estrés Progresivas (10 / 25 / 50 / 100 Concurrentes)

Ejecución real contra servidor local `bootstrap(0)` (`ENFORCE_STRICT_SESSION_AUTH=true`, `PAYMENT_MODE=sandbox`, `RATE_LIMIT_MAX_PER_MIN=100000`) alternando `/health`, `/api/v1/auth/session` (cookie `VIEWER`) y `/api/v1/legal/documents`:

| Concurrentes | Solicitudes | Exitosas (`200`) | Errores | Throughput (`req/s`) | `p50` (ms) | `p95` (ms) | `p99` (ms) | `RSS` (MB) | `heapUsed` (MB) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `10` | `200` | `200` | `0` | `763.9` | `8.73` | `47.84` | `54.97` | `114.2` | `32.6` |
| `25` | `400` | `400` | `0` | `1,254.2` | `18.59` | `33.33` | `39.24` | `130.1` | `27.7` |
| `50` | `600` | `600` | `0` | `1,512.4` | `24.50` | `97.11` | `113.35` | `153.5` | `51.6` |
| `100` | `800` | `800` | `0` | `1,625.5` | `50.44` | `100.07` | `105.21` | `175.8` | `49.6` |

- **Límites honestos:** Medición sobre memoria local sin latencia de red a Cloud SQL/Redis ni medios WebRTC reales. Niveles superiores (`> 100`) y prueba en nube quedan pendientes de `PROD-01`.
