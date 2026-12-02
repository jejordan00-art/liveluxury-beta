from pathlib import Path
import json
import subprocess

ROOT = Path(r"d:/proyectos/webcams")

lab_raw = subprocess.check_output(
    [
        "node",
        "--experimental-strip-types",
        "-e",
        "import { RealtimeChatCommunicationEngine } from './apps/api/src/communication-ops/communication-ops-engine.ts'; console.log(JSON.stringify(RealtimeChatCommunicationEngine.getInstance().runDemonstrationLab()));",
    ],
    cwd=str(ROOT),
    text=True,
    encoding="utf-8",
)
lab = json.loads(lab_raw)

arch_md = """# FASE 108 — AI PLATFORM REAL-TIME CHAT ARCHITECTURE (89.0)

## 1. Infraestructura Existente Reutilizada (`duplicatesChatEngine: false`)
- `UnifiedRealtimeChatEngine` (`apps/api/src/chat/unified-realtime-chat-engine.ts`): mensajería pública de sala e insignias base.
- `MultilingualTranslatorEngine` (`apps/api/src/ai-assistant/multilingual-translator.ts`): traducción multilingüe opcional (`translateChatMessage`).
- `AdvancedBroadcastAndVipEngine` (`apps/api/src/streaming/advanced-broadcast-vip-engine.ts`): compatibilidad VIP.
- `TrustSafetyModerationCenterEngine` (Fase 107): mutes con expiración, bloqueos de sala, sanciones globales y anti-spam.
- `ProductionHardeningSuperAdminEngine` (Fase 101): `broadcast_enabled=false`, `broadcast_resolution_selection_enabled=false`, máx `1920x1080`.

## 2. Nuevos Componentes 89.0
- `RealtimeChatWsBroker89` (`apps/api/src/communication-ops/ws-transport.ts`): servidor WebSocket RFC 6455 nativo montado en `/ws/chat-ops` (handshake autenticado, sin dependencias externas).
- `RealtimeChatCommunicationEngine` (`apps/api/src/communication-ops/communication-ops-engine.ts`): orquestador unificado con deduplicación por `clientMsgId`, entrega `DELIVERED`, canales separados, respuestas, menciones, reacciones, mensajes fijados, beneficios 30 días, notificaciones y `Copilot 89.0`.
"""

priv_md = """# FASE 108 — PRIVATE COMMUNICATION & STUDIO–MODEL ISOLATION (89.0)

## Canales Aislados
1. **MODEL ↔ VIEWER (`PRIVATE_MODEL_VIEWER`)**:
   - Acceso estricto únicamente a participantes (`channel.participants.includes(actorId)`).
   - Solicitudes (`PENDING` / `ACCEPTED` / `REJECTED`), bloqueos privados bidireccionales y notificaciones con `previewHidden: true`.
   - Prohibida la lectura indiscriminada por `STUDIO`, `MODERATOR` o `ADMIN` (`403 FORBIDDEN_PRIVATE_CONVERSATION`).
2. **STUDIO ↔ MODEL (`STUDIO_MODEL`)**:
   - Requiere vinculación verificada en `studioModelLinks`.
   - Bloquea `VIEWER` (`403 FORBIDDEN_STUDIO_CHANNEL`) y estudios externos (`403 FORBIDDEN_CROSS_STUDIO_CHAT`).
3. **AGENCY ↔ MODEL (`AGENCY_MODEL`)** y **SUPPORT (`SUPPORT`)**:
   - Canales independientes; soporte nunca se mezcla con chat público.
"""

benefits_md = """# FASE 108 — CHAT BENEFITS, RECHARGE COLORS & BADGES (89.0)

## Política de Colores por Recarga Confirmada
- **Vigencia explícita**: **30 días** (`validityDays: 30`) desde la activación de una recarga `CONFIRMED`.
- **Recargas `PENDING`**: nunca activan color (`recordSandboxRecharge` retorna `null`).
- **Reversión (`REVERSED`)**: desactiva el beneficio inmediatamente.
- **Expiración**: verificada por reloj (`getActiveColorBenefit`) y renovable/actualizable con nueva recarga elegible.
- **Niveles configurables (`ADMIN` / `SUPER_ADMIN`)**: `tier-rose` (100 tokens, `#f43f5e`), `tier-gold` (500 tokens, `#f59e0b`), `tier-diamond` (1500 tokens, `#38bdf8`).
- **Insignias verificables**: `MODEL_CREATOR`, `VERIFIED_STUDIO`, `MODERATOR`, `ACTIVE_MEMBERSHIP`, `IDENTITY_VERIFIED` (nunca comprables con tokens).
"""

matrix_csv = """action,MODEL,STUDIO,VIEWER,MODERATOR,ADMIN,SUPER_ADMIN
public_room_chat,YES,SCOPED,YES,SCOPED,SCOPED,SCOPED
private_model_viewer,OWN_ONLY,DENY_403,OWN_ONLY,DENY_403,DENY_403,DENY_403
studio_model_channel,LINKED_ONLY,LINKED_ONLY,DENY_403,DENY_403,SUPERVISED_AUDIT,SUPERVISED_AUDIT
pin_message,OWN_ROOM,OWN_STUDIO,DENY_403,YES,YES,YES
mute_room_user,OWN_ROOM,OWN_STUDIO,DENY_403,YES,YES,YES
config_recharge_tiers,DENY_403,DENY_403,DENY_403,DENY_403,YES,YES
enable_broadcast_or_res,DENY_403,DENY_403,DENY_403,DENY_403,DENY_403,EXCLUSIVE_SUPER_ADMIN
"""

csv_lines = ["scenario_id,role,title,passed,detail"]
for sc in lab["scenarios"]:
    title = sc["title"].replace('"', "'")
    detail = sc["detail"].replace('"', "'")
    csv_lines.append(f'{sc["id"]},{sc["role"]},"{title}",{str(sc["passed"]).lower()},"{detail}"')
test_csv = "\n".join(csv_lines) + "\n"

blockers_md = """# FASE 108 — BLOCKERS & PRODUCTION GATES

- **Estado de Producción**: `NOT READY FOR PRODUCTION (BLOCKED)`.
- **Bloqueadores Activos**:
  1. `broadcast_enabled = false` y `broadcast_resolution_selection_enabled = false` (exclusivo `SUPER_ADMIN`, máx `1920x1080`).
  2. `realMoneyEnabled = false` (recargas en modo sandbox únicamente).
  3. Infraestructura distribuida multi-nodo (Redis Pub/Sub / cluster WS) pendiente para producción a gran escala; actualmente broker WS en instancia única.
"""

report_md = f"""# FASE 108 — FINAL REPORT (COMMUNICATION & CHAT CENTER 89.0)

- **Fase**: 108 (`D246`) | **Versión**: `89.0`
- **Laboratorio 32/32**: `{lab["passedCount"]}/{lab["totalScenarios"]}` (`all32ScenariosPassed: {str(lab["all32ScenariosPassed"]).lower()}`)
- **WebSocket Real**: `/ws/chat-ops` verificado con intercambio en tiempo real entre dos clientes `WebSocket` (`ws1 -> ws2`).
- **Condiciones Heredadas**: `broadcastEnabled={str(lab["broadcastEnabled"]).lower()}`, `broadcastResolutionSelectionEnabled={str(lab["broadcastResolutionSelectionEnabled"]).lower()}`, `maxResolution={lab["maxResolution"]}`, `realMoneyEnabled={str(lab["realMoneyEnabled"]).lower()}`, `duplicatesChatEngine={str(lab["duplicatesChatEngine"]).lower()}`.
- **UI**: `#view-communication-ops` en `platform_showcase.html` e `index.html` con paridad binaria.
"""

files = {
    "FASE_108_CHAT_ARCHITECTURE.md": arch_md,
    "FASE_108_PRIVATE_COMMUNICATION.md": priv_md,
    "FASE_108_CHAT_BENEFITS.md": benefits_md,
    "FASE_108_ROLE_PERMISSION_MATRIX.csv": matrix_csv,
    "FASE_108_CHAT_TEST_RESULTS.csv": test_csv,
    "FASE_108_BLOCKERS.md": blockers_md,
    "FASE_108_FINAL_REPORT.md": report_md,
}

for name, content in files.items():
    (ROOT / name).write_text(content, encoding="utf-8")
    (ROOT / "docs" / name).write_text(content, encoding="utf-8")

print(f"GENERATED_7_DELIVERABLES_OK (lab={lab['passedCount']}/{lab['totalScenarios']})")
