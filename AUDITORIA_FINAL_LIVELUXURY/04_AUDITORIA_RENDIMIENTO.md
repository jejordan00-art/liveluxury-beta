# 04_AUDITORIA_RENDIMIENTO.md — Load, Stress, WebSocket y Capacidad Medida

**Fuente Detallada:** `PERF_LOAD_STRESS_REPORT.md` y `PERF_LOAD_STRESS_RESULTS.json`  
**Runner Reproducible:** `scripts/perf_load_stress_runner.mjs`  

## Resultados Post-Optimización (Staging Local `127.0.0.1`)
- **API Lectura (`GET /api/v1/creators`, objetivo `p95 < 500 ms`):**
  - `10 VUs`: `p95 = 23.04 ms`, `0%` error | `100 VUs`: `p95 = 83.30 ms`, `0%` error | `250 VUs`: `p95 = 198.44 ms`, `0%` error | `500 VUs`: `p95 = 297.82 ms`, `6.6% NET_ERR` (bajó desde `24.2%`).
- **API Operativa (`GET /api/v1/ledger/balance`, objetivo `p95 < 800 ms`):**
  - `10..500 VUs`: **`0%` error en todos los niveles**; a `500 VUs`: `p95 = 237.07 ms`, `1681.7 RPS`.
- **HTML Estático (`50 VUs`, `~3.29 MB`):** `p95` bajó de `929.89 ms` a **`770.20 ms`** (`-17.2%`) mediante caché en memoria con `mtimeMs`.
- **No Ejecutados / Bloqueados:** Soak continuo `15–60 min` (`NOT EXECUTED`) y carga real de video WebRTC en SFU (`BLOCKED`, requiere `PROD-02`).
