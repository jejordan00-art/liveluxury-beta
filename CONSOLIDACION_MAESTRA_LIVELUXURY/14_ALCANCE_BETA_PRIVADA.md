# 14. Definición de Alcance de Beta Privada Controlada

| Capacidad | Clasificación | Condiciones obligatorias |
| --- | --- | --- |
| Invitaciones cerradas y registro con casillas explícitas | `ALLOWED_WITH_RESTRICTIONS` | Acceso por invitación/cuentas de prueba; `ENFORCE_STRICT_SESSION_AUTH=true` |
| Cuentas de prueba (6 roles), paneles, soporte y Trust & Safety | `ALLOWED_FOR_PRIVATE_BETA` | Datos sintéticos únicamente; sin datos personales reales |
| Billetera, tokens, propinas y suscripciones sandbox | `ALLOWED_WITH_RESTRICTIONS` | Obligatorio `PAYMENT_MODE=sandbox` y `REAL_PAYMENTS_ENABLED=false` |
| Pagos reales, retiros reales, reembolsos reales | `DISABLED` | Bloqueado por `REAL_PAYMENTS_ENABLED=false` y falta de `PROD-02` |
| Streaming WebRTC en vivo hacia internet abierto | `DISABLED` | Bloqueado por `BROADCAST_ENABLED=false` y falta de LiveKit/coturn (`PROD-03`) |
| Verificación KYC productiva y publicación comercial | `BLOCKED_PENDING_VALIDATION` | Pendiente `PROD-03` y aprobación jurídica `COMP-01..02` |
