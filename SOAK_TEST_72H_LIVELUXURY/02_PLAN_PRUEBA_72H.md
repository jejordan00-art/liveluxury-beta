# 02. Plan de Prueba Continua de 72 Horas (6 Fases)

| Fase | Periodo | Objetivo | Carga / Escenarios | Criterio de aceptación propuesto | Estado |
| --- | --- | --- | --- | --- | --- |
| 1 | `0–12 h` | Estabilidad inicial | 6 roles, `/health`, `/auth/session`, `/legal/documents`, `5` concurrentes | `0%` 5xx, `p95 < 250ms` (propuesto) | `NOT_EXECUTED` |
| 2 | `12–24 h` | Concurrencia y uso normal | `15` concurrentes, exploración, billetera y soporte sandbox | Sin crecimiento sostenido de RSS/heap | `NOT_EXECUTED` |
| 3 | `24–36 h` | Comunicación y sesiones | WebSocket `/ws/chat-ops`, expiración/renovación de sesión | `0` fugas de sockets ni mensajes cruzados | `NOT_EXECUTED` |
| 4 | `36–48 h` | Resiliencia y recuperación | Reinicios controlados, reconexión DB/Redis/WS | Recuperación automática sin duplicados | `BLOCKED` (`PROD-01`) |
| 5 | `48–60 h` | Degradación y recursos | Comparativa RSS, heap, CPU, descriptores y logs | Pendiente de ejecución en staging continuo | `NOT_EXECUTED` |
| 6 | `60–72 h` | Estabilidad final y regresión | `npm test` + Python AI + auditoría de logs | `0` regresiones ni errores acumulados | `NOT_EXECUTED` |
