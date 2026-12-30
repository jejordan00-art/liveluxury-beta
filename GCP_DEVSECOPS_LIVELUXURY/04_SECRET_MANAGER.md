# 04 — Google Secret Manager (Inventario y Políticas)

**Estado de inspección en vivo en GCP:** `BLOCKED` (sin acceso al proyecto GCP).

## Secretos Requeridos (Separados por Entorno: `dev` / `staging` / `prod`)
1. `DATABASE_URL` (usuario `liveluxury_app`, nunca `postgres`).
2. `REDIS_URL` (Memorystore con AUTH + TLS).
3. `APP_SECRET` / `JWT_SECRET` (firma de sesiones).
4. `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`, `TURN_SHARED_SECRET`.
5. `SUMSUB_WEBHOOK_SECRET` / `VERIFF_WEBHOOK_SECRET`.
6. `CCBILL_SALT` / `SEGPAY_WEBHOOK_SECRET`.
7. `EMAIL_API_KEY` / `SMTP_PASS`, `EMAIL_WEBHOOK_SECRET`.
8. `INTERNAL_AI_API_KEY`.

- **Reglas:** Versionado automático, rotación mínima trimestral o tras incidente, acceso por `secretAccessor` acotado por secreto, auditoría de acceso Cloud Audit Logs y validación fail-closed al arrancar (`env-validator.ts`, `LiveKitSfuService`, `SumsubKycAdapter`).
