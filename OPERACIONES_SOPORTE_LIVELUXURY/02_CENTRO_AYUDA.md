# 02 — Centro de Ayuda (12 Categorías)

Implementado en `SupportOperationsHub.listHelpCenterArticles` (`apps/api/src/support-helpdesk/support-operations-hub.ts`):
1. `REGISTRO_ACCESO` — Registro y acceso seguro
2. `VERIFICACION_IDENTIDAD` — Verificación de identidad (KYC)
3. `RECUPERACION_CONTRASENA` — Recuperación de contraseña
4. `CONFIGURACION_PERFIL` — Configuración de perfil
5. `BILLETERA_TOKENS` — Billetera y tokens
6. `PAGOS_TRANSACCIONES` — Pagos y transacciones
7. `SUSCRIPCIONES` — Suscripciones
8. `SALAS_PUBLICAS_PRIVADAS` — Salas públicas y privadas
9. `MODELOS_ESTUDIOS` — Modelos y estudios
10. `SEGURIDAD_PRIVACIDAD` — Seguridad y privacidad
11. `REPORTES_DENUNCIAS` — Reportes y denuncias
12. `PROBLEMAS_TECNICOS` — Problemas técnicos

Cada artículo incluye `articleId`, `title`, `description`, `category`, `content`, `updatedAt` y `published`, sin exponer detalles internos ni formas de evadir controles.
