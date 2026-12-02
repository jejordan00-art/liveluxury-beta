# FASE 108 — AI PLATFORM REAL-TIME CHAT ARCHITECTURE (89.0)

## 1. Infraestructura Existente Reutilizada (`duplicatesChatEngine: false`)
- `UnifiedRealtimeChatEngine` (`apps/api/src/chat/unified-realtime-chat-engine.ts`): mensajería pública de sala e insignias base.
- `MultilingualTranslatorEngine` (`apps/api/src/ai-assistant/multilingual-translator.ts`): traducción multilingüe opcional (`translateChatMessage`).
- `AdvancedBroadcastAndVipEngine` (`apps/api/src/streaming/advanced-broadcast-vip-engine.ts`): compatibilidad VIP.
- `TrustSafetyModerationCenterEngine` (Fase 107): mutes con expiración, bloqueos de sala, sanciones globales y anti-spam.
- `ProductionHardeningSuperAdminEngine` (Fase 101): `broadcast_enabled=false`, `broadcast_resolution_selection_enabled=false`, máx `1920x1080`.

## 2. Nuevos Componentes 89.0
- `RealtimeChatWsBroker89` (`apps/api/src/communication-ops/ws-transport.ts`): servidor WebSocket RFC 6455 nativo montado en `/ws/chat-ops` (handshake autenticado, sin dependencias externas).
- `RealtimeChatCommunicationEngine` (`apps/api/src/communication-ops/communication-ops-engine.ts`): orquestador unificado con deduplicación por `clientMsgId`, entrega `DELIVERED`, canales separados, respuestas, menciones, reacciones, mensajes fijados, beneficios 30 días, notificaciones y `Copilot 89.0`.
