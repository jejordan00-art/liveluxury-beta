# 08 — Infraestructura GCP, Cloud Run e IAM

**Estado:** `BLOCKED_EXTERNAL` (Requiere validación en vivo sobre el proyecto GCP propietario).

## Referencia Actual
- URL de staging verificada en sesiones previas: `https://liveluxury-beta-81435484397.us-east1.run.app/#room`
- Configuración de despliegue en repositorio: `Dockerfile` y `render.yaml` (staging).

## Checklist Obligatorio antes de Producción
1. **IAM Mínimo Privilegio:** Cuenta de servicio dedicada para Cloud Run sin roles `Owner` ni `Editor`; acceso acotado a `Secret Manager Secret Accessor`, `Cloud SQL Client` y `Storage Object User` sobre buckets específicos.
2. **Secret Manager:** Migrar `AUTH_SESSION_SECRET`, `KYC_HMAC_SECRET`, credenciales de base de datos, SMTP y pasarela fuera de variables de entorno planas.
3. **Red y Cloud Armor:** Balanceador HTTPS con Cloud Armor (WAF + rate-limiting por IP/ruta) y egress controlado vía VPC Connector hacia Cloud SQL/Memorystore.
4. **Concurrencia y Salud:** Configurar `min-instances >= 1` en producción para evitar cold starts en WebSockets/auth y readiness probe en `/health`.
