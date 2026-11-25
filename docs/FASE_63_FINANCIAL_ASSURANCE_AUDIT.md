# Auditoría Previa del Sistema Financiero (Fase 63)

## 1. Servicios Existentes Consolidados (SSOT — Sin Duplicación)
- **Ledger Base USD (`apps/api/src/ledger`):** Moneda base estricta USD ($0.05/token = 5 centavos enteros), doble entrada e integridad matemática.
- **Global Payments & Expansion (`apps/api/src/global-payments`, `apps/api/src/global-expansion`):** Pagos reales en `HARD_LOCKED 403` (Regla 7), Stripe/PayPal bloqueados y sandbox CCBill/Segpay/Paxum/Cosmo.
- **Fase 60 & 61 Gates:** Producción comercial permanece en `NO_GO`; toda conciliación en Fase 63 se etiqueta `SANDBOX_SYNTHETIC_ONLY`.
