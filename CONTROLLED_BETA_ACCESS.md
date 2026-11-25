# Sistema de Acceso a Beta Cerrada

- Invitaciones de un solo uso (`maxUses: 1`), con expiración (`expiresAtUtc`) y revocación inmediata (`revokeBetaInvite`).
- Verificado en `Prueba 3` y tests HTTP: usuarios no invitados reciben `403 INVITE_REQUIRED`; códigos revocados o reutilizados reciben `403 INVITE_INVALID_OR_REVOKED`.
