# 13 — Hallazgos y Remediaciones

| Severidad | Hallazgo | Ubicación / Evidencia | Remediación |
|---|---|---|---|
| **Crítico (Externo)** | Sin inspección en vivo de GCP Cloud Run, IAM y Secret Manager | `gcloud` ausente localmente | Ejecutar auditoría en vivo con `roles/viewer` + `roles/iam.securityReviewer` y migrar secretos a Secret Manager (`BLOCKED`) |
| **Alto (Externo)** | Cloud SQL PostgreSQL 16 y Memorystore Redis 7 sin provisión en VPC privada | `POSTGRESQL_REDIS_LIVELUXURY/` | Provisionar en `us-east1` sin IP pública (`BLOCKED`) |
| **Medio (Cerrado en Repo)** | Trivy FS no escaneaba explícitamente secretos/IaC ni existía scan de imagen Docker ni job DAST en CI | `.github/workflows/ci-release-pipeline.yml` | Añadido `scanners: vuln,config,secret`, build + `trivy` image scan y `dast-staging-zap` (`zaproxy/action-baseline@v0.14.0`) |
| **Bajo (Cerrado en Repo)** | `.dockerignore` no excluía las carpetas de auditoría/entregables | `.dockerignore` | Excluidas `AUDITORIA_FINAL_LIVELUXURY`, `PRODUCTION_READINESS_LIVELUXURY`, `POSTGRESQL_REDIS_LIVELUXURY`, `LIVEKIT_WEBRTC_LIVELUXURY`, `KYC_COMPLIANCE_LIVELUXURY`, `PAYMENT_GATEWAYS_LIVELUXURY`, `SMTP_EMAIL_LIVELUXURY`, `GCP_DEVSECOPS_LIVELUXURY` |
