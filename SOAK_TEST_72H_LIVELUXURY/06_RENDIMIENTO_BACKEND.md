# 06. Rendimiento del Backend

Métricas observadas en la **sonda base local de 9 s** (`scripts/soak-test-72h-runner.mjs --duration-seconds=9`, `0` errores en `24,790` solicitudes totales):

| Ventana | Concurrencia | Exitosas | Errores | `rps` | `p50` (ms) | `p95` (ms) | `RSS` (MB) | `heapUsed` (MB) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `initial` (0–3 s) | `5` | `6,853` | `0` | `2,284.3` | `1.82` | `4.15` | `248.3` | `92.4` |
| `middle` (3–6 s) | `15` | `8,907` | `0` | `2,965.1` | `4.42` | `8.41` | `297.1` | `110.5` |
| `final` (6–9 s) | `5` | `9,030` | `0` | `3,010.1` | `1.43` | `2.71` | `304.5` | `122.1` |

- **Estado de prueba prolongada de 72 h:** **`NOT_EXECUTED`**.
