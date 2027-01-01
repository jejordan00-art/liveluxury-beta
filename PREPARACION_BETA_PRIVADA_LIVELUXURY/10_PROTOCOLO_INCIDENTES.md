# 10. Protocolo de Incidentes

Basado en `ControlledBetaLaunchEngine` (`DETECTADO` .. `RESUELTO` / `EN_SEGUIMIENTO`) y `RealtimeOpsRecovery133Engine`:
1. **Detección y Registro:** Automática por anomalía/salud o manual vía soporte/moderación con ID único y severidad (`P0`–`P3`).
2. **Clasificación y Contención:**
   - **Suspensión inmediata de la beta (`P0`):** Acceso no autorizado a datos, fuga de secretos, fallo de barrera 18+ o inconsistencia contable.
   - **Contención técnica:** Revocación de invitaciones/participantes (`revokeInvitation`, `revokeParticipant`), revocación de tokens de sesión (`authService.revokeToken`) y desactivación de flags de módulo.
3. **Investigación, Comunicación y Cierre:** Preservación de bitácora inmutable (`audit_logs`), post-mortem documentado y re-validación antes de reabrir.
