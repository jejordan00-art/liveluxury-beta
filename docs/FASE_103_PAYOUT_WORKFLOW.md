# FASE 103 — Flujo de Solicitudes de Retiro, Validación y Pagos Sandbox

- **Beneficiario Seguro:** `setBeneficiaryProfile` enmascara cuentas (`****4821`), prohíbe enviar/almacenar CVV (`HTTP 422`) y exige verificación `18+` + KYC aprobado (`HTTP 403`).
- **Máquina de Estados:** `DRAFT -> REQUESTED -> PENDING_VERIFICATION -> UNDER_REVIEW -> APPROVED/REJECTED/ON_HOLD/PAID (Sandbox)/FAILED`.
- **Idempotencia y Segregación de Funciones:** `idempotencyKey` evita retiros duplicados; el beneficiario jamás puede aprobar su propio retiro (`HTTP 403 SELF_APPROVAL_FORBIDDEN`). Proveedor caído marca `FAILED` sin reintentos ciegos.
