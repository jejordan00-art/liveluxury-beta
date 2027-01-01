# 08. WebSocket, Chat y Comunicación

- **Evidencia puntual existente:** `streaming-chat-privacy.test.ts` verifica rechazo de upgrade `/ws/chat-ops` sin sesión (`401`) y aceptación con cookie `VIEWER` (`101`), además de aislamiento de mensajes.
- **Estado de prueba prolongada de 72 h (conexiones largas / reconexión continua):** **`NOT_EXECUTED`**.
