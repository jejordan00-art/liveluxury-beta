# 14. Pruebas de Degradación Progresiva

- **Comparativa 9 s (sonda base local, NO 72h):**
  - Latencia `p95`: `4.15 ms` (inicial) -> `8.41 ms` (carga 15x) -> `2.71 ms` (final). Sin degradación de latencia en 9 s.
  - Memoria `RSS`: `248.3 MB` -> `297.1 MB` -> `304.5 MB`.
- **Evolución real a 12h / 24h / 36h / 48h / 60h / 72h:** **`NOT_EXECUTED`** (requiere corrida continua con `--duration-seconds=259200`).
