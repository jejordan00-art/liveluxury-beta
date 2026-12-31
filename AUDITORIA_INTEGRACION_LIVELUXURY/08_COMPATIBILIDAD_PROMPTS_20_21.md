# 08 — Compatibilidad entre PROMPT 20 y PROMPT 21

- **Contenedor (`Dockerfile` + `.dockerignore`):** `apps/api/src/legal/` se copia dentro de `COPY --chown=node:node apps/api ./apps/api`; `LIMPIEZA_PRIVACIDAD_LEGAL_LIVELUXURY` y `AUDITORIA_INTEGRACION_LIVELUXURY` no inflan la imagen (excluidas en `.dockerignore` / archivos `.md`).
- **Variables de Seguridad:** `ENFORCE_STRICT_SESSION_AUTH=true`, `PAYMENT_MODE=sandbox`, `REAL_PAYMENTS_ENABLED=false` y `BROADCAST_ENABLED=false` se mantienen intactas en `Dockerfile`, `render.yaml` y runtime.
- **Autenticación y Rutas:** Las nuevas rutas `/api/v1/legal/*`, `/api/wallet/faucet` y `/api/v1/ledger/faucet` conviven sin colisiones con las rutas existentes y respetan `strictAuth`.
