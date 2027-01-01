# 12. Observabilidad

- **Motores verificados:** `apps/api/src/ops-observability/` (`Fase 123`, `2/2` PASS) y `apps/api/src/realtime-ops-133/` (`Fase 133`, `3/3` PASS).
- **Controles:**
  - Acceso a logs globales denegado para `VIEWER` (`403`) y vista de seguridad restringida a `SUPER_ADMIN`.
  - Redacción automática de secretos, contraseñas, tokens y cuentas bancarias en payloads (`redactLogPayload` y pruebas de `Fase 133`).
  - Endpoint `/health` verificado con respuesta `200`.
- **Pendiente externo:** Integración con Cloud Monitoring / Cloud Logging en vivo en GCP (`PROD-01` -> `BLOCKED`).
