# 08. Monitoreo y Alertas

- **Componentes existentes:** `/health` (`200`), `EnterpriseOperationsObservabilityEngine` (`Fase 123`), `RealtimeOpsRecovery133Engine` (`Fase 133`) y `redactLogPayload` (`DataGovernanceEngine`).
- **Umbrales propuestos iniciales para piloto cerrado (valores propuestos de referencia, sujetos a ajuste con infraestructura Cloud SQL/Redis en vivo):**
  - Tasa de errores HTTP 5xx > `1%` en ventana de `5 min` -> Alerta `P1`.
  - Latencia `p95` API > `250 ms` sostenida (referencia local medida: `18.41 ms` a `25` concurrentes) -> Alerta `P2`.
  - Fallos repetidos de autenticación / intentos de acceso `403` anómalos -> Detección de anomalía en `OperationalSafetyService`.
  - Caída de `/health` -> Suspensión / contención inmediata `P0`.
- **Privacidad en logs:** Prohibido registrar contraseñas, tokens de sesión, documentos de identidad o datos bancarios.
