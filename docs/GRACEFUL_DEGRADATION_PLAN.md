# Plan de Degradación Controlada (Graceful Degradation)

- Servicios C3 (`ai-recommendations`) se degradan sin afectar streaming ni pagos.
- **Regla inmutable:** `evaluateGracefulDegradation()` rechaza con `403` cualquier intento de desactivar verificación 18+, autenticación o integridad financiera durante una contingencia (`HALT_PROTECTED_OPERATIONS_FAIL_CLOSED`).
