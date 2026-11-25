# Recuperación de Chat y WebSockets (Escenario 5)

- `deliverPendingChatOnReconnect()` evita duplicados mediante `deliveredMsgIds` y bloquea la entrega de mensajes pendientes a cualquier usuario cuyos permisos fueron revocados durante la desconexión (`CHAT_PERMISSION_REVOKED_DURING_DISCONNECT`).
