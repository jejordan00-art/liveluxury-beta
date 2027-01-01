# 03. Configuración del Entorno de Soak Test

- **Script ejecutor:** `scripts/soak-test-72h-runner.mjs` (Node.js `--experimental-strip-types`).
- **Comando para ejecución real de 72 h en host dedicado:**
  `node --experimental-strip-types scripts/soak-test-72h-runner.mjs --duration-seconds=259200`
- **Variables forzadas por el runner:** `ENFORCE_STRICT_SESSION_AUTH=true`, `PAYMENT_MODE=sandbox`, `REAL_PAYMENTS_ENABLED=false`, `BROADCAST_ENABLED=false`.
- **Limitación del entorno actual:** Sesión interactiva sin proceso persistente de 72 h ni instancias Cloud SQL / Redis 7 / LiveKit en vivo (`PROD-01`, `PROD-03`).
