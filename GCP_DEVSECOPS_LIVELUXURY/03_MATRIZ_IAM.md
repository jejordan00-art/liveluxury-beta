# 03 — Matriz de Permisos IAM (Mínimo Privilegio)

**Estado de inspección en vivo en GCP:** `BLOCKED` (sin `gcloud` ni acceso `roles/iam.securityReviewer` al proyecto GCP).

| Cuenta de Servicio | Propósito | Roles Mínimos Recomendados | Prohibido |
|---|---|---|---|
| `sa-liveluxury-api@` | Backend Cloud Run | `roles/cloudsql.client`, `roles/secretmanager.secretAccessor`, `roles/logging.logWriter`, `roles/monitoring.metricWriter` | `Owner`, `Editor`, `cloudsql.admin`, llaves JSON estáticas |
| `sa-liveluxury-ai@` | Microservicio Python AI | `roles/secretmanager.secretAccessor` (solo secreto `INTERNAL_AI_API_KEY`), `roles/logging.logWriter` | Acceso a Cloud SQL o Secretos financieros |
| `sa-cicd-deployer@` | GitHub Actions vía WIF | `roles/run.developer`, `roles/artifactregistry.writer`, `roles/iam.serviceAccountUser` (acotado) | `Owner`, llaves JSON permanentes (usar Workload Identity Federation) |
| `sa-db-migrator@` | Migraciones controladas | `roles/cloudsql.client` + ejecución manual/pipeline con aprobación | Acceso permanente desde runtime público |
