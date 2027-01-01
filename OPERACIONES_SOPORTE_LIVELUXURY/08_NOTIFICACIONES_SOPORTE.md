# 08 — Notificaciones de Soporte

- Conectadas mediante `TransactionalEmailService` (`apps/api/src/notifications/email-transport.ts`) con `NoopSandboxEmailAdapter` en pruebas/staging.
- Eventos cubiertos: creación de ticket (`sup_create_*`), nueva respuesta (`sup_reply_*`), actualización de estado/asignación/escalación/resolución/cierre (`sup_upd_*`).
- **Cero correos reales enviados** durante las pruebas y cero exposición de datos privados en el cuerpo del aviso.
