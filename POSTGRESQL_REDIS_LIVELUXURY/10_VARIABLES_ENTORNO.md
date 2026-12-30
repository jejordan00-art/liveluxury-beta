# 10 — Variables de Entorno por Entorno (Sin Secretos)

| Variable | Development | Staging | Production | Origen / Seguridad |
|---|---|---|---|---|
| `NODE_ENV` | `development` | `staging` | `production` | Env no sensible |
| `DATABASE_URL` | `postgresql://...@localhost:5432/streaming_db` | `postgresql://liveluxury_app@<VPC_IP>:5432/liveluxury_staging?sslmode=require` | `postgresql://liveluxury_app@<VPC_IP>:5432/liveluxury_prod?sslmode=require` | **Secret Manager** |
| `REDIS_URL` | `redis://localhost:6379` | `rediss://<VPC_IP>:6379` | `rediss://<VPC_IP>:6379` | **Secret Manager** |
| `ENFORCE_STRICT_SESSION_AUTH` | `true` | `true` | `true` | Obligatorio |
| `REAL_PAYMENTS_ENABLED` | `false` | `false` | `false` (hasta cierre PROD-01) | Bloqueo seguridad |
| `BROADCAST_ENABLED` | `false` | `false` | `false` (hasta cierre PROD-02) | Bloqueo seguridad |
| `PGSSLMODE` | `disable` | `require` | `verify-full` | TLS obligatorio nube |
