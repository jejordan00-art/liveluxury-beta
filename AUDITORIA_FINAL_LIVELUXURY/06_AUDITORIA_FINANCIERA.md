# 06_AUDITORIA_FINANCIERA.md — Ledger, Pagos Sandbox, Concurrencia y Retiros

**Fuente Detallada:** `FINANCIAL_AUDIT_REPORT.md`  
**Modo:** `PAYMENT_MODE=sandbox`, `REAL_PAYMENTS_ENABLED=false` (cero dinero real).

- **Integridad Contable (`LedgerEngine`):** Doble entrada (`TOTAL DÉBITOS = TOTAL CRÉDITOS`), split `80/20`, idempotencia por `idempotencyKey` y reversos compensatorios sin borrar historial.
- **Concurrencia (`financial-audit.test.ts`):** `20` propinas simultáneas de `50 TEST` contra `250 TEST` → `5` exitosas, `15` rechazadas (`402`), saldo final `0` (`0` saldos negativos, `0` doble gasto).
- **Correcciones Aplicadas:** `POST /api/v1/payments/webhook` corregido a `handleProcessWebhook` (HMAC-SHA256); `/api/v1/media-vault/wallet/sandbox-credit` y `/purchased-library` protegidos con `strictAuth` (`401`/`403`/`400`).
- **Bloqueador Producción (`PROD-01`):** Pasarelas reales CCBill/Segpay bloqueadas hasta underwriting y contratos mercantiles.
