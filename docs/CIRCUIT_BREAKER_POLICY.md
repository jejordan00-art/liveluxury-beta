# Política de Circuit Breakers, Timeouts y Reintentos

- Umbral configurable (por defecto 3 fallos consecutivos -> estado `OPEN`).
- Recuperación controlada (`resetCircuitBreakerOnRecovery` -> `CLOSED`).
- Prohibido reintentar movimientos monetarios sin idempotencia verificada (integración Fase 63).
