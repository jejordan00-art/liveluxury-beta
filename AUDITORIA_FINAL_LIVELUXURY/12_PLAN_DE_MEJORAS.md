# 12_PLAN_DE_MEJORAS.md — Plan de Trabajo Priorizado Pre-Producción

**Fecha:** 2026-12-30  

1. **[P0 — Bloqueador] Persistencia Administrada (PostgreSQL 16 + Redis 7):** Conectar instancias administradas, aplicar `packages/database/schema.sql` + `migrations/001_roles_indexes_rls.sql`, unificar `AuthService`/`UserManagementEngine` y ejecutar prueba real de backup/restore.
2. **[P0 — Bloqueador `PROD-01`] Pasarela de Pagos Adulta Real:** Completar underwriting con CCBill/Segpay antes de habilitar `REAL_PAYMENTS_ENABLED=true`.
3. **[P0 — Bloqueador `PROD-02`] Clúster WebRTC LiveKit SFU + `coturn`:** Desplegar nodos dedicados con TLS y ejecutar pruebas reales de video/audio concurrente antes de habilitar `BROADCAST_ENABLED=true`.
4. **[P0 — Bloqueador `PROD-03`] KYC Real + Revisión Legal:** Integrar Sumsub/Veriff productivo (`SUMSUB_WEBHOOK_SECRET` en Secret Manager) y validación jurídica 18+ / 2257.
5. **[P1] Proveedor SMTP Transaccional & DNS:** Integrar envío SMTP/API, plantillas HTML y registros `SPF`/`DKIM`/`DMARC`.
6. **[P1] Verificación GCP Live & Escáneres CI:** Auditar Cloud Run/IAM/Secret Manager/Cloud Monitoring desde cuenta GCP e integrar `semgrep`/`trivy` en GitHub Actions.
7. **[P2] Refactorización de Monolitos:** Modularizar `apps/api/src/main.ts` (`13,820` líneas) y `platform_showcase.html` (`51,738` líneas, consolidando `<h1>` único por vista y reduciendo payload `3.29 MB`).
