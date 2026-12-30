# 06 — Integración Frontend WebRTC

**Estado:** Parcial (interfaz de sala, controles OBS/LiveKit y estados visuales presentes en `platform_showcase.html`; conexión media real contra LiveKit SFU requiere servidor SFU activo y prueba de cámara/micrófono real).

## Controles y Estados Requeridos
- **Estados visibles obligatorios:** `CONNECTING` (Conectando), `LIVE` (En vivo confirmado por SFU), `RECONNECTING` (Reconectando), `DISCONNECTED` (Desconectado), `ENDED` (Finalizado), `ERROR` (Error de conexión).
- **Seguridad Frontend:** El cliente nunca recibe `LIVEKIT_API_SECRET` ni `TURN_SHARED_SECRET`; únicamente solicita su JWT efímero y sus `iceServers` temporales al backend autenticado.
- **Regla de Honestidad:** No se marca la integración frontend como funcional en vivo hasta ejecutar prueba real de audio/video contra el servidor LiveKit SFU en staging.
