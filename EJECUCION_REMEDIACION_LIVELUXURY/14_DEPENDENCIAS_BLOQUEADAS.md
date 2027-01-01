# 14. Dependencias Bloqueadas Externamente

| ID | Dependencia | Razón de bloqueo | Impacto |
| --- | --- | --- | --- |
| `PROD-01` | Google Cloud SQL PostgreSQL 16, Redis 7, Secret Manager y backups/restore en vivo | Sin acceso GCP ni aprobación presupuestaria | Impide persistencia productiva y auditoría cloud en vivo |
| `PROD-02` | CCBill / Segpay (cuentas comerciales, merchant IDs y webhooks reales) | Sin underwriting ni contratos comerciales | Mantiene `PAYMENT_MODE=sandbox` y `REAL_PAYMENTS_ENABLED=false` |
| `PROD-03` | LiveKit SFU/`coturn`, SMTP transaccional (SPF/DKIM/DMARC) y Sumsub/Veriff productivo | Sin contratación ni infraestructura externa desplegada | Mantiene `BROADCAST_ENABLED=false`, `NoopSandboxEmailAdapter` y KYC sandbox |
| `COMP-01..04` | Entidad legal, domicilio, DPO, agente DMCA, aprobación jurídica `1.0.0-beta` y retención | Pendiente de definición empresarial y asesoría legal | Impide lanzamiento comercial y cobertura jurídica formal |
