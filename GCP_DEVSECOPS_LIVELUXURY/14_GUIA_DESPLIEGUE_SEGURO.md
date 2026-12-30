# 14 — Guía de Despliegue Seguro (Staging -> Producción)

1. **Mantener bloqueos de seguridad en staging:** `ENFORCE_STRICT_SESSION_AUTH=true`, `PAYMENT_MODE=sandbox`, `REAL_PAYMENTS_ENABLED=false`, `BROADCAST_ENABLED=false`.
2. **Provisionar GCP en `us-east1`:** Cloud SQL PostgreSQL 16 privado, Memorystore Redis 7 privado, VPC Connector, Secret Manager y cuentas de servicio de mínimo privilegio (`03_MATRIZ_IAM.md`).
3. **Ejecutar Pipeline CI/CD en GitHub Actions:** Verificar que `ci-verify` (`npm test`, Python `unittest`, Semgrep `p/security-audit`, Trivy FS + Docker Image) apruebe en verde (`0` CRITICAL/HIGH).
4. **Ejecutar DAST controlado en Staging:** Lanzar `workflow_dispatch` -> `dast-staging-zap` contra la URL de staging autorizada.
5. **Probar restauración de backup en aislado:** Certificar RPO/RTO antes de cualquier aprobación en `production-gate`.
