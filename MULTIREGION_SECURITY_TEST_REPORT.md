# Reporte de Pruebas de Seguridad y Privacidad Multirregión

- Verificados 17 tests unitarios en `apps/api/src/global-expansion/global-expansion-engine.test.ts` y 5 tests HTTP en `apps/api/src/main.test.ts`:
  - Bloqueo backend de intento de bypass cambiando país en navegador (`403 FRONTEND_BYPASS_BLOCKED`).
  - Bloqueo de pagos reales (`403 REAL_PAYMENTS_HARD_LOCKED`).
  - Rechazo de proveedores incompatibles (Stripe/PayPal).
  - Inmutabilidad del Ledger SHA-256 al cambiar moneda de visualización.
  - Legal Hold automático en solicitudes de eliminación con registros obligatorios.
