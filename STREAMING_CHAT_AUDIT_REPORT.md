# STREAMING_CHAT_AUDIT_REPORT.md — Auditoría de Streaming, Salas, Modelos, Espectadores y Chat

**Fecha:** 2026-12-30  
**Entorno:** Staging local (`ENFORCE_STRICT_SESSION_AUTH=true`, `broadcastEnabled=false`, tope `1920x1080`)  
**Suite Dedicada:** [apps/api/src/streaming/streaming-chat-privacy.test.ts](apps/api/src/streaming/streaming-chat-privacy.test.ts)

---

## 1. Inventario de Salas, Streaming y Chat (Real vs. Simulado)

| Componente | Implementación Real en Repositorio | Estado |
|---|---|---|
| **Salas Públicas (`StreamingEngine`)** | Tokens efímeros firmados HMAC (`canPublish` solo creador con KYC, `canSubscribe` espectadores 18+), estados `ACTIVE`, `PAUSED_PRIVACY`, `ENDED`, filtro `listActiveRooms()` solo públicas activas | **Implementado (Tokens/Señalización)** |
| **Shows Privados (`PrivateSessionController`)** | Solicitud, inicio, cobro por minuto (`tick`) y cierre con validación de sesión y saldo | **Implementado (Sandbox)** |
| **WebSocket Chat Ops (`/ws/chat-ops`)** | Upgrade RFC-6455 real con `CommunicationOpsEngine` (`pub-`, `sm-`, `pm-`), verificación de sesión y bloqueo de suplantación | **Implementado (Endurecido)** |
| **Chat y Moderación (`/api/v1/chat/*`)** | Publicación, historial, mute/kick/ban con control de rol (`MODEL`, `MODERATOR`, `ADMIN`, `SUPER_ADMIN`) | **Implementado (Endurecido)** |
| **Media Server WebRTC / SFU / OBS** | Motores de laboratorio y diagnóstico sintético (`broadcastEnabled=false`, máx. `1920x1080`) | **BLOCKED (`PROD-02`: sin clúster LiveKit/coturn 24/7 en vivo)** |

---

## 2. Vulnerabilidades Encontradas y Corregidas

1. **P0 — Suplantación en WebSocket `/ws/chat-ops` (`apps/api/src/main.ts`):**
   - **Antes:** Confiaba en `?userId=` y `?role=` de la URL sin validar cookie `platform_session` ni token `Bearer`.
   - **Corrección:** Extrae y verifica `platform_session` / `Bearer` en el handshake `upgrade`; bajo `strictAuth` rechaza con `401 Unauthorized` sin sesión y usa exclusivamente `session.userId` y `session.role`.
2. **P0 — Suplantación de Moderación en `POST /api/v1/chat/moderation` y `/api/v1/chat/message`:**
   - **Antes:** Aceptaba `body.isModelOrAdmin: true` sin sesión y omitía `MODERATOR`/`SUPER_ADMIN`.
   - **Corrección:** Exige sesión bajo `strictAuth` (`401`), valida `['MODEL', 'MODERATOR', 'ADMIN', 'SUPER_ADMIN']` desde `session.role` y rechaza `VIEWER` con `403`.
3. **P1 — Filtro Estricto en `StreamingEngine.listActiveRooms()`:**
   - **Corrección:** Filtra `r.status === 'ACTIVE' && !(r as any).isPrivate` para evitar exposición de salas privadas o finalizadas en el listado público.

---

## 3. Evidencia de Pruebas (Tras Última Edición)

- **Suite Streaming / Salas Privadas / WebSocket / Chat (`streaming-chat-privacy.test.ts` + `streaming-controller.test.ts` + `streaming-engine.test.ts`):** `14/14` **PASS** (`0` fallos).
- **Regresión Completa Node.js (`npm test`):** `1848/1848` **PASS** en `147` suites (`0` fallos, `0` omitidas, `31.96s`).
- **Compatibilidad Responsive UI:** Verificada previamente en Desktop (`1440×900`) y Mobile (`390×844`) con `0` errores de consola JS y `0` overflow horizontal.

---

## 4. Dictamen GO / NO-GO

- **GO para Staging / Beta Controlada** (señalización, tokens efímeros, salas públicas/privadas en sandbox, WebSocket `/ws/chat-ops` y moderación de chat verificados).
- **NO-GO para Transmisión Media en Vivo Comercial** hasta desplegar clúster dedicado LiveKit SFU + `coturn` TURN/STUN con TLS (`PROD-02`) y ejecutar pruebas de video/audio WebRTC reales con múltiples espectadores simultáneos.
