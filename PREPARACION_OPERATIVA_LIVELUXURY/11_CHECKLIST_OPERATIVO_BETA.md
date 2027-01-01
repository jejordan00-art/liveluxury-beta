# 11. Checklists Operativos de Beta Privada

## Antes de Iniciar Operaciones
- Confirmar `ENFORCE_STRICT_SESSION_AUTH=true`, `PAYMENT_MODE=sandbox`, `REAL_PAYMENTS_ENABLED=false`, `BROADCAST_ENABLED=false`.
- Verificar `/health` (`200`) y ausencia de incidentes `P0` abiertos.
- Confirmar lista autorizada de cuentas piloto e invitaciones vigentes.

## Diario (Durante la Beta)
- Revisar tickets `CRITICAL`/`HIGH` y reportes pendientes de moderación.
- Revisar alertas de errores 5xx, fallos de autenticación y bitácora administrativa (`getAuditLog`).
- Confirmar cero transacciones reales y cero envíos no autorizados.

## Al Finalizar Operaciones / Cierre de Ventana
- Verificar cierre o escalamiento de incidentes activos.
- Revocar invitaciones expiradas/no usadas y revisar cuentas piloto inactivas.
- Respaldar evidencia operativa sin exponer secretos ni PII.
