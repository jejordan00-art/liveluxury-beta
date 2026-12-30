# 05_AUDITORIA_ROLES_PERMISOS.md — Matriz de Aceptación de los Seis Roles

**Fuente Detallada:** `RBAC_IAM_SECURITY_REPORT.md`  

| Rol | Login & Sesión | UI Dinámica Verificada (E2E) | Aislamiento Backend (`strictAuth`) | Estado |
|---|---|---|---|---|
| **ESPECTADOR (`VIEWER`)** | `viewer@demo.com` (`200`) | `#header-studio-btn` y `#platform-tool-container` ocultos; navega `#home`, `#wallet` | Bloqueado `403` en `/studios/*`, `/admin/*`, `/global-admin/*`, `/chat/moderation`, inbox ajeno | **APROBADO** |
| **MODELO (`MODEL`)** | `model@demo.com` (`200`) | `#header-studio-btn` visible (`#view-studio`); herramientas admin ocultas | Solo privacidad/pánico y recursos propios; bloqueado en estudios/admin | **APROBADO** |
| **ESTUDIO (`STUDIO`)** | `studio@demo.com` (`200`) | `#platform-tool-container` visible (`#view-agency`) | `StudiosController` valida `studio.ownerUserId === req.user.id` (`403` BOLA cruzado) | **APROBADO** |
| **MODERADOR (`MODERATOR`)** | `moderator@demo.com` (`200`) | `#platform-tool-container` visible (`#view-moderation`) | Modera chat (`200`); bloqueado en finanzas/liquidaciones/global-admin (`403`) | **APROBADO** |
| **ADMIN (`ADMIN`)** | `admin@demo.com` (`200`) | `#platform-tool-container` y `#header-studio-btn` visibles | Gestión operativa autorizada; bloqueado en acciones exclusivas `SUPER_ADMIN` | **APROBADO** |
| **SUPER_ADMIN (`SUPER_ADMIN`)** | `superadmin@demo.com` (`200`) | Acceso completo autorizado en UI | Gobernanza global y cambios de rol/suspensión con invalidación inmediata de sesión | **APROBADO** |
