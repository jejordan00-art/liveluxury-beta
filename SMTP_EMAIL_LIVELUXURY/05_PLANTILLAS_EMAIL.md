# 05 — Catálogo de 16 Plantillas de Correo

Implementadas en `apps/api/src/notifications/email-transport.ts` (`EmailTemplateKind`) con versión **HTML responsive** (paleta LiveLuxury `#101827`, `#1B2638`, `#4385F5`, `#F4F7FC`) y **texto plano**, escape XSS y cero secretos:

1. `USER_REGISTRATION` — Registro de usuario
2. `WELCOME_VERIFICATION` — Verificación de correo electrónico
3. `WELCOME_ONBOARDING` — Bienvenida
4. `PASSWORD_RESET_LINK` — Recuperación de contraseña (enlace de un solo uso)
5. `PASSWORD_CHANGED_CONFIRMATION` — Confirmación de cambio de contraseña
6. `SUSPICIOUS_LOGIN_ALERT` — Inicio de sesión sospechoso
7. `ACCOUNT_SUSPENDED` — Suspensión de cuenta
8. `ACCOUNT_REACTIVATED` — Reactivación de cuenta
9. `SECURITY_ALERT` — Notificaciones de seguridad
10. `STUDIO_INVITE` — Invitaciones de estudios (`MODEL`, `STUDIO`)
11. `ADMIN_GOVERNANCE_ALERT` — Notificaciones administrativas (`ADMIN`, `SUPER_ADMIN`)
12. `SUBSCRIPTION_CONFIRMED` — Confirmación de suscripción
13. `PAYMENT_NOTIFICATION` — Notificaciones de pagos
14. `PAYOUT_SETTLEMENT` — Confirmación de transacciones / liquidaciones
15. `FINANCIAL_ACTIVITY_ALERT` — Alertas de actividad financiera
16. `INTERNAL_AUTHORIZED_COMM` — Comunicaciones internas autorizadas (`MODERATOR`, `ADMIN`, `SUPER_ADMIN`)
