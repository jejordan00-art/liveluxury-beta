# 11. Plan de Continuidad del Negocio (BCP)

- **Servicios críticos (Prioridad 1):** Autenticación/sesiones (`ENFORCE_STRICT_SESSION_AUTH=true`), barrera 18+, integridad del ledger/billetera y registros de moderación/auditoría.
- **Funcionalidades que deben permanecer deshabilitadas durante contingencia:** Pagos/retiros reales (`REAL_PAYMENTS_ENABLED=false`), transmisiones en vivo (`BROADCAST_ENABLED=false`) y registro abierto (`PRIVATE_BETA_INVITE_ONLY=true`).
- **Criterios de suspensión:** Inconsistencia en ledger, fallo de control 18+, fuga de datos/secretos o indisponibilidad de PostgreSQL.
- **Criterios de reanudación:** Restauración verificada con checksum, cuadre exacto de ledger (`reconcileAll`), rotación de credenciales afectadas y aprobación humana explícita.
