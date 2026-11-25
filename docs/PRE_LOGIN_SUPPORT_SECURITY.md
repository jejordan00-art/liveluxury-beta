# Seguridad de Soporte Pre-Login (Anti-Enumeración)

- `submitPreLoginRecoveryRequest` responde de manera neutral (`accountExistsDisclosed: false`) para evitar enumeración de cuentas y exige token de verificación para seguimiento (`requiresVerificationTokenToTrack: true`).
