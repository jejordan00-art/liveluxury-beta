# 15. Proyección de Crecimiento (Estimaciones vs Medición)

> **Advertencia:** Solo los valores de `10`–`100` concurrentes HTTP locales están **medidos**; los escenarios con DB/Streaming en vivo son **estimaciones pendientes de validación**.

| Escenario | Usuarios concurrentes estimados | Estado actual | Recursos requeridos |
| --- | --- | --- | --- |
| Beta privada pequeña (sandbox, sin video vivo) | `10–25` sintéticos/invitados | Medido localmente (`763–1,254 req/s`, `0` err) | Staging único + `PRIVATE_BETA_INVITE_ONLY=true` |
| Crecimiento inicial | `50–100` | Medido solo HTTP local (`1,512–1,625 req/s`) | Cloud SQL PG 16 + Redis 7 (`PROD-01`) + LiveKit (`PROD-03`) |
| Crecimiento moderado / elevado | `> 100` | **No demostrado (`BLOCKED`)** | Multi-instancia Cloud Run + Redis Pub/Sub + SFU multi-nodo + cotización |
