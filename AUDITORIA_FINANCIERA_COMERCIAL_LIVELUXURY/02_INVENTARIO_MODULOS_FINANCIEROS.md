# 02. Inventario de Módulos Financieros

| Módulo | Archivos principales | Estado |
| --- | --- | --- |
| Ledger y Billeteras | `apps/api/src/ledger/ledger-engine.ts`, `ledger-controller.ts`, `types.ts` | Operativo (Sandbox) |
| Auditoría Financiera | `apps/api/src/ledger/financial-audit.test.ts`, `commercial-financial-audit.test.ts` | Operativo (Sandbox) |
| Pasarelas y Orquestador | `apps/api/src/payments/adult-gateways.ts`, `commercial-payment-orchestrator.ts`, `payments-controller.ts`, `conditional-payments-engine.ts`, `types.ts` | Operativo (Sandbox) |
| Liquidaciones y Retiros | `apps/api/src/settlement-scheduling/settlement-scheduling-engine.ts` | Operativo (Sandbox) |
| Suscripciones y Facturación | `apps/api/src/subscriptions-billing/subscriptions-billing-engine.ts` | Operativo (Sandbox) |
| Pagos y Proveedores Globales | `apps/api/src/global-payments/global-payments-engine.ts`, `apps/api/src/global-payment-providers/global-payment-providers-engine.ts` | Operativo (Sandbox) |
| UI Pública | `platform_showcase.html`, `index.html` | Limpio de textos TEST |
