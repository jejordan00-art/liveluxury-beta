# 05 — Bloqueos y Restricciones de Usuarios

Implementado en `OperationalSafetyService`:
- **Scopes:** `BLOCK`, `MUTE`, `PRIVATE_ROOM_BAN`.
- **Validación en Backend:** `canInteractOrEnterPrivateRoom` impide contacto o ingreso a salas privadas a usuarios bloqueados.
- **Anti-Evasión:** `removeUserRestriction` prohíbe explícitamente que un usuario restringido elimine sus propias restricciones (`403 FORBIDDEN_SELF_UNBLOCK`); solo el titular que aplicó el bloqueo o `MODERATOR`/`ADMIN`/`SUPER_ADMIN` pueden levantarlo con registro de auditoría.
