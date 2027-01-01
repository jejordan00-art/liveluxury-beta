# 03. Configuración y Separación de Entornos

| Parámetro | Desarrollo Local | Staging / Beta Privada Sandbox | Producción (Bloqueada) |
| --- | --- | --- | --- |
| `ENFORCE_STRICT_SESSION_AUTH` | `true` | `true` | `true` |
| `PAYMENT_MODE` | `sandbox` | `sandbox` | Requiere `PROD-02` |
| `REAL_PAYMENTS_ENABLED` | `false` | `false` | Requiere `PROD-02` |
| `BROADCAST_ENABLED` | `false` | `false` | Requiere `PROD-03` |
| `PRIVATE_BETA_INVITE_ONLY` | Opcional (`false`/`true`) | **`true`** | Política de apertura |
| DB / Redis | Memoria / local | Cloud SQL + Redis aislados (`PROD-01`) | Cloud SQL + Redis dedicados (`PROD-01`) |
