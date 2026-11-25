# Motor de Correlación de Eventos de Seguridad

- **Regla ATO (`POSSIBLE_ACCOUNT_TAKEOVER_CORRELATION`):** Al detectar `>= 3` eventos `AUTH_LOGIN_FAILED` seguidos de `AUTH_ANOMALOUS_SESSION` para un mismo `pseudonymousActorId`, genera una alerta `P1` con confianza `0.84`.
- **Restricción Ética y Operativa:** `autoPermanentBanApplied: false`. Ninguna puntuación automática puede aplicar un baneo permanente sin revisión humana.
