# 19. Plan de Correcciones y Ejecución Real de 72h

1. **Aprovisionar entorno continuo aislado (`PROD-01`):** Conectar Cloud SQL PostgreSQL 16 + Redis 7 en staging.
2. **Ejecutar el runner real durante 72 horas continuas en un host/VM dedicado:**
   `node --experimental-strip-types scripts/soak-test-72h-runner.mjs --duration-seconds=259200`
3. **Capturar métricas reales a las 12 h, 24 h, 36 h, 48 h, 60 h y 72 h** (RSS, heap, conexiones PG/Redis, latencia `p95`, tasa de errores y WebSockets).
4. **Emitir dictamen definitivo (`STABLE_72H` / `UNSTABLE`) únicamente con la evidencia de las 72 horas reales.**
