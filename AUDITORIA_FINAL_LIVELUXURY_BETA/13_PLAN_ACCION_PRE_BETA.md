# 13 — Plan de Acción Pre-Beta (Prioridades P0–P3)

| Prioridad | Acción Concreta | Responsable | Dependencia / Criterio de Cierre |
| :--- | :--- | :--- | :--- |
| **P0 (Obligatorio Pre-Beta Real)** | Aprovisionar Cloud SQL PostgreSQL 16 + Redis 7 (`PROD-01`), aplicar `schema.sql`, `001`, `002` y verificar `pg_dump` / `pg_restore` real | DevOps / Infra | `DR_READY` y persistencia real verificada sin pérdida tras reinicio |
| **P0 (Obligatorio Pre-Beta Real)** | Configurar proveedor SMTP real con `SPF`/`DKIM`/`DMARC` y credenciales en Secret Manager (`PROD-03`) | DevOps / Backend | Envío real de correo de verificación y recuperación de contraseña probado |
| **P0 (Obligatorio Pre-Beta Real)** | Confirmar entidad legal/fiscal (`COMP-01`), aprobar textos `1.0.0-beta` (`COMP-02`), designar DPO/Agente DMCA (`COMP-03`) y política de retención (`COMP-04`) | Legal / Dirección | Firma jurídica documentada antes de admitir usuarios reales |
| **P1 (Pre-Beta Streaming / KYC)** | Desplegar `LiveKit SFU` + `coturn` (`PROD-03`) y conectar sandbox real de Sumsub/Veriff si la beta incluye verificación real de modelos | Infra / Compliance | Prueba real A/V 60 min y webhook KYC sandbox vivo (`PASS`) |
| **P1 (Estabilidad y CI)** | Ejecutar push autorizado a rama remota para correr `.github/workflows/ci-release-pipeline.yml` (Semgrep, Trivy, ZAP) y correr `scripts/soak-test-72h-runner.mjs --duration-seconds=259200` en staging | QA / DevOps | Pipeline verde en GitHub Actions y soak test 72h sin fugas ni errores |
| **P2 (Comercial Futuro)** | Underwriting y credenciales sandbox/live CCBill / Segpay (`PROD-02`) manteniendo `REAL_PAYMENTS_ENABLED=false` hasta aprobación comercial | Finanzas / Backend | Conciliación real en sandbox de pasarela verificada |
| **P3 (Deuda Técnica)** | Modularizar `apps/api/src/main.ts` (`13,921` líneas) y dividir `platform_showcase.html` (`~3.14 MB`, `DEBT-01..02`), instalar `eslint`/`tsc` y corregir `UX-MOB-01` | Frontend / Backend | Reducción de bundle inicial y lint/typecheck automatizado |
