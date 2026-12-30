# 12 — Cumplimiento PCI DSS, Roles y Riesgos (`PROD-01`)

- **PCI DSS (Arquitectura Hosted Checkout):** LiveLuxury rechaza explícitamente PAN/CVV (`400 CARD_DATA_NOT_ALLOWED_USE_HOSTED_TOKENIZATION`) y delega captura de tarjetas a CCBill FlexForms / Segpay PayPage, reduciendo el alcance PCI DSS (SAQ A sujeto a verificación del asesor QSA).
- **RBAC 6 Roles:** `VIEWER` recarga/envía propinas y consulta solo lo propio (`403` en transacciones ajenas); `MODEL`/`STUDIO` reciben ingresos 80/20; `MODERATOR` recibe `403` en conciliación financiera; `ADMIN`/`SUPER_ADMIN` acceden a conciliación y ajustes trazables.
- **Bloqueadores Externos (`PROD-01`):** Alta comercial y underwriting con Segpay/CCBill, credenciales merchant reales en Secret Manager y pruebas en vivo contra sandbox oficial del procesador.
