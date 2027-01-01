# 09. Operación Financiera en Modo Sandbox

- **Estado activo:** `PAYMENT_MODE=sandbox`, `REAL_PAYMENTS_ENABLED=false`.
- **Operaciones permitidas en prueba (`ADMIN`/`SUPER_ADMIN`):** Faucet sandbox (`handleFaucet`), conciliación (`reconcileAll`), revisión de reclamaciones financieras sandbox en `SupportOperationsHub` (sin alterar saldos reales).
- **Operaciones bloqueadas:** Cobros reales, retiros reales, reembolsos reales, modificación manual de saldos o comisiones sin trazabilidad (`PROD-02` -> `BLOCKED`).
- **Prohibición para Soporte:** El personal de soporte no puede aprobar pagos, cambiar saldos ni consultar tarjetas crudas (`rawCardNumber` rechazado con `400`).
