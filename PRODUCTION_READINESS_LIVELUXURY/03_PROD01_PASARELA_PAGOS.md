# 03 — PROD-01: Pasarela de Pagos Comerciales y Conciliación

**Estado:** `BLOCKED_EXTERNAL` (Sandbox operativo; dinero real desactivado con `REAL_PAYMENTS_ENABLED=false` y `PAYMENT_MODE=sandbox`).

## Inventario Interno Existente
- `apps/api/src/ledger/ledger-engine.ts`: Motor de contabilidad de doble entrada (`creditFaucet`, `processTip` 80/20, `processReversal`, idempotencia estricta).
- `apps/api/src/ledger/ledger-controller.ts`: Controlador HTTP con validación de sesión (`401`), verificación de edad (`403 AGE_VERIFICATION_REQUIRED`), montos enteros positivos (`400`) y reversos exclusivos de `ADMIN` (`403`).
- `packages/database/postgres-ledger-repository.ts`: Persistencia atómica PostgreSQL para cuentas y asientos contables.

## Requisitos Externos para Habilitar Producción
1. **Cuenta Mercantil High-Risk / Adult-Friendly:** Contratación con procesador compatible (ej. Segpay, Epoch, CCBill o adquirente autorizado según jurisdicción) con soporte de cobros recurrentes y liquidación a modelos/estudios.
2. **Webhooks Firmados e Idempotentes:** Endpoint receptor con validación HMAC-SHA256, tolerancia de timestamp (<= 300s) y rechazo de eventos duplicados (`idempotencyKey`).
3. **Gestión de Contracargos (Chargebacks) y Retiros (Payouts):** Cola de retención temporal de fondos antes de habilitar retiros y conciliación diaria automática contra el ledger.
4. **Secretos en Secret Manager:** `PAYMENT_WEBHOOK_SECRET` y llaves API fuera del repositorio y de variables en texto plano.

## Criterio de Aceptación
- Pruebas E2E en modo sandbox del procesador real (compra, suscripción, propina, reembolso, chargeback simulado) con **0 discrepancias** contables antes de cambiar `REAL_PAYMENTS_ENABLED=true`.
