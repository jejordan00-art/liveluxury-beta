# 08. Escalabilidad de WebSocket y Chat

- **Estado actual:** `/ws/chat-ops` en `main.ts` exige cookie `HttpOnly` (`401` anónimo, `101` autenticado), pero gestiona clientes conectados en la instancia local de Node.js.
- **Límite multi-instancia:** Con `>= 2` réplicas de backend, un mensaje publicado en la instancia A no llega a clientes conectados a la instancia B sin un bus **Redis Pub/Sub** (documentado como requisito para escalado horizontal de chat/notificaciones en tiempo real).
