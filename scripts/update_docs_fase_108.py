from pathlib import Path

ROOT = Path(r"d:/proyectos/webcams")

ps = ROOT / "docs/PROJECT_STATE.md"
t = ps.read_text(encoding="utf-8")
t = (
    t.replace("Fase 107", "Fase 108")
    .replace("D245", "D246")
    .replace("1,732", "1,735")
    .replace("1,727", "1,730")
    .replace("88.0", "89.0")
)
ps.write_text(t, encoding="utf-8")

dec = ROOT / "docs/DECISIONS.md"
dt = dec.read_text(encoding="utf-8").rstrip()
if "## D246:" not in dt:
    dt += """

## D246: Fase 108 — AI Platform Advanced Real-Time Chat, Private Messaging & Creator Communication Center 89.0
- Implementado `RealtimeChatCommunicationEngine` (`apps/api/src/communication-ops/communication-ops-engine.ts`) y broker WebSocket RFC 6455 (`apps/api/src/communication-ops/ws-transport.ts` en `/ws/chat-ops`), reutilizando `UnifiedRealtimeChatEngine`, `MultilingualTranslatorEngine`, `TrustSafetyModerationCenterEngine` (Fase 107) y `ProductionHardeningSuperAdminEngine` (`duplicatesChatEngine: false`).
- Soportados chat público de sala, mensajes privados `MODEL<->VIEWER` con privacidad estricta (`403` ante lectura ajena), canal interno `STUDIO<->MODEL` aislado por estudio, `AGENCY<->MODEL`, soporte, deduplicación por `clientMsgId`, respuestas, menciones, reacciones emoji, mensajes fijados, colores por recarga confirmada con vigencia explícita de 30 días, insignias verificables y `Copilot 89.0` solo asesor.
- Verificado con 1,735 pruebas totales (1,730 Node.js en 147 suites incluyendo WebSocket real entre dos clientes y 240 pruebas HTTP/WS en `main.test.ts` + 5 Python IA), 32/32 escenarios de demostración y E2E en navegador desktop (`1440x900`) y móvil (`390x844`) sobre `#view-communication-ops`.
- Estado de producción: `NOT READY FOR PRODUCTION (BLOCKED)` (`broadcast_enabled=false`, `broadcast_resolution_selection_enabled=false`, máx `1920x1080`, `realMoneyEnabled=false`).
"""
    dec.write_text(dt, encoding="utf-8")

print("DOCS_108_UPDATED_OK")
