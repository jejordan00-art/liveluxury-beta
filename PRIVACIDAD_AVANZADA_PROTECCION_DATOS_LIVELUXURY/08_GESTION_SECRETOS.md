# 08. Gestión de Secretos

- **Repositorio:** Existe `.env.example` (sin `.env` con secretos reales en el árbol de trabajo).
- **Guardias de producción verificadas:**
  - `auth-engine.ts`: rechaza secreto por defecto en producción.
  - `ai-service-client.ts` y `kyc-orchestrator.ts`: bloquean arranque en `NODE_ENV=production` si faltan `INTERNAL_AI_API_KEY` o `SUMSUB_WEBHOOK_SECRET`.
  - `render.yaml`: usa `generateValue: true` para `APP_SECRET` y `JWT_SECRET`.
- **Pendiente externo (`PROD-01`):** Conexión y rotación en vivo con GCP Secret Manager (`BLOCKED`).
