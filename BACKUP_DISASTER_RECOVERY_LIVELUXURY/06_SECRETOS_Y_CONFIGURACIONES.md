# 06. Protección de Secretos y Configuraciones

- **Implementado:**
  - `ai-service-client.ts` y `kyc-orchestrator.ts` lanzan error en `NODE_ENV=production` si faltan secretos (`INTERNAL_AI_API_KEY`, `SUMSUB_WEBHOOK_SECRET`).
  - `render.yaml` usa `generateValue: true` para `APP_SECRET` y `JWT_SECRET` sin exponer valores en Git.
  - `DataGovernanceEngine.redactLogPayload` redactor de contraseñas, tokens y cuentas.
- **Recuperación segura:** Los respaldos de configuración no deben incluir secretos en texto plano; las credenciales deben residir exclusivamente en Secret Manager / variables protegidas y rotarse ante cualquier incidente.
- **Estado GCP Secret Manager:** **`BLOCKED`** (`PROD-01`).
