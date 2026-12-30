# PERF_LOAD_STRESS_REPORT.md — E2E, Smoke, Load, Stress, WebSocket y Optimización de LiveLuxury

**Fecha:** 2026-12-30  
**Entorno Probado:** Staging local aislado (`127.0.0.1`, `NODE_ENV=staging`) — sin saturar producción ni Cloud Run externo.  
**Runner Reproducible:** [scripts/perf_load_stress_runner.mjs](scripts/perf_load_stress_runner.mjs)  
**Resultados Exportados:** [PERF_LOAD_STRESS_RESULTS.json](PERF_LOAD_STRESS_RESULTS.json)

---

## 1. Inventario de Infraestructura y Alcance Real

- **Herramientas:** Node.js `>=20` (`fetch`, `node:http`, `node:test`) y Chromium WebView (`browser` subagent). `k6` y `locust` no están instalados en el host; Playwright no está en `package.json`.
- **Distinción Obligatoria (HTTP vs. WebSocket vs. WebRTC):**
  - **HTTP/REST + Auth + Ledger:** Probado con carga progresiva `10, 25, 50, 100, 250, 500` VUs concurrentes.
  - **WebSocket (`/ws/chat-ops`):** Upgrade RFC-6455 real verificado (`101 Switching Protocols` para `VIEWER`, `403` para `ANONYMOUS`).
  - **WebRTC Media (SFU LiveKit / OBS):** **BLOCKED en laboratorio local** (sin clúster LiveKit/coturn externo activo; los motores de señalización y laboratorio pasan pruebas unitarias, pero no equivalen a espectadores de video real).
  - **Soak 15–60 minutos:** **NOT EXECUTED** en esta sesión (ejecutadas ráfagas de estrés de `500` concurrentes y `500` ops de ledger).

---

## 2. Bugs y Cuellos de Botella Detectados y Corregidos (Antes vs. Después)

| Área | Antes (Baseline) | Corrección Aplicada | Después (Verificado) |
|---|---|---|---|
| **Smoke `GET /api/v1/streaming/rooms`** | HTTP **`500`** (`listActiveRooms` inexistente) | Añadido `listActiveRooms()` en [streaming-engine.ts](apps/api/src/streaming/streaming-engine.ts) | HTTP **`200`** (7/7 Smoke checks OK) |
| **Fallas JSON Malformado** | HTTP **`500`** (`SyntaxError` sin capturar) | Captura `SyntaxError` / `INVALID_JSON` en [main.ts](apps/api/src/main.ts) | HTTP **`400`** (`INVALID_JSON`) |
| **HTML Estático (`50` VUs, ~2.5 MB)** | `p95 = 929.89 ms`, `avg = 774.93 ms`, `52.7 RPS` | Caché en memoria con `mtimeMs` + `Cache-Control: public, max-age=60` | `p95 = 770.20 ms` (**`-17.2%`**), `avg = 617.12 ms` (**`-20.4%`**), `62.5 RPS` (**`+18.6%`**) |
| **Concurrencia `500` VUs (`GET /creators`)** | `24.2%` `NET_ERR` (`121/500`) | Backlog TCP `2048` + `keepAliveTimeout = 65000` | `6.6%` `NET_ERR` (`33/500`, **`-72.7%`** caídas loopback) |

---

## 3. Resultados Medidos de Load & Stress Testing (Post-Optimización)

### A. API de Lectura (`GET /api/v1/creators`) — Objetivo p95 < 500 ms
| VUs Concurrentes | Total (ms) | RPS | p50 (ms) | p90 (ms) | p95 (ms) | p99 (ms) | Error % | RSS (MB) |
|---|---|---|---|---|---|---|---|---|
| 10 | 26.01 | 384.5 | 19.89 | 22.77 | **23.04** | 23.04 | 0% | 117.3 |
| 25 | 30.74 | 813.2 | 25.55 | 27.02 | **27.33** | 27.86 | 0% | 112.3 |
| 50 | 55.77 | 896.5 | 37.38 | 47.00 | **47.23** | 47.45 | 0% | 118.1 |
| 100 | 94.76 | 1055.4 | 66.86 | 82.01 | **83.30** | 84.03 | 0% | 131.0 |
| 250 | 223.60 | 1118.1 | 153.38 | 196.99 | **198.44** | 201.53 | 0% | 140.5 |
| 500 | 341.55 | 1463.9 | 195.85 | 286.26 | **297.82** | 302.39 | 6.6% (`NET_ERR`) | 185.4 |

### B. API Operativa Autenticada (`GET /api/v1/ledger/balance`) — Objetivo p95 < 800 ms
| VUs Concurrentes | Total (ms) | RPS | p50 (ms) | p90 (ms) | p95 (ms) | p99 (ms) | Error % | RSS (MB) |
|---|---|---|---|---|---|---|---|---|
| 10 | 10.62 | 941.4 | 7.94 | 8.14 | **8.19** | 8.19 | 0% | 119.5 |
| 25 | 22.54 | 1108.9 | 17.06 | 19.37 | **19.69** | 20.03 | 0% | 112.5 |
| 50 | 36.09 | 1385.4 | 27.23 | 28.51 | **28.60** | 28.63 | 0% | 119.1 |
| 100 | 70.07 | 1427.2 | 51.96 | 53.80 | **53.84** | 53.92 | 0% | 131.4 |
| 250 | 114.51 | 2183.3 | 82.19 | 89.84 | **90.29** | 90.43 | 0% | 157.5 |
| 500 | 297.32 | 1681.7 | 206.60 | 236.13 | **237.07** | 238.59 | **0%** | 199.1 |

### C. Fallas, WebSocket & Regresión
- **Fallas controladas:** JSON inválido `400`, token alterado `401`, rol prohibido `403`, ruta inexistente `404`.
- **WebSocket `/ws/chat-ops`:** `VIEWER` -> `101 Switching Protocols`; `ANONYMOUS` -> `403 Forbidden`.
- **Regresión Completa (`npm test`):** `1841/1841` **PASS** (`147` suites, `0` fallos, `37.67s`).

---

## 4. Capacidad Comprobada y Dictamen GO / NO-GO

- **Capacidad HTTP Estable Comprobada (Staging Single-Node):** Hasta **250 VUs** concurrentes con `0%` de errores y `p95 < 200 ms` en lectura, y **500 VUs** con `0%` de errores en `/ledger/balance` (`p95 = 237.07 ms`) y `/health` (`p95 = 182.31 ms`).
- **Pendientes:** Modularizar `platform_showcase.html` (~2.5 MB) para reducir transferencia HTML inicial, ejecutar soak test `15–60 min` en staging cloud cuando haya base de datos persistente, y validar capacidad real de media WebRTC con clúster LiveKit/coturn dedicado.
- **Dictamen:** **GO para Staging / Beta Controlada**; **NO-GO para Producción Comercial** hasta cerrar `PROD-01..03`, PostgreSQL/Redis y pruebas de carga WebRTC reales.
