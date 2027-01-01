# 16. Riesgos y Bloqueos

1. **`PROD-01` (`CRITICAL` / `BLOCKED`):** Sin Cloud SQL PG 16, Redis 7 ni backups/restore reales en GCP; en memoria los datos se pierden al reiniciar.
2. **`PROD-02` (`CRITICAL` / `BLOCKED`):** Sin contratos ni credenciales reales de CCBill/Segpay.
3. **`PROD-03` (`HIGH` / `BLOCKED`):** Sin LiveKit SFU/`coturn`, sin proveedor SMTP ni DNS `SPF`/`DKIM`/`DMARC`, y sin Sumsub/Veriff productivo.
4. **`COMP-01..04` (`CRITICAL` / `BLOCKED`):** Entidad legal, DPO, agente DMCA y revisión jurídica formal de documentos `1.0.0-beta` pendientes.
