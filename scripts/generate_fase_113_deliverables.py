from pathlib import Path
import json
import subprocess

ROOT = Path(r"d:/proyectos/webcams")
lab_raw = subprocess.check_output(
    [
        "node",
        "--experimental-strip-types",
        "-e",
        "import { MonetizedMessagingFanCenterEngine } from './apps/api/src/monetized-messaging/monetized-messaging-engine.ts'; console.log(JSON.stringify(MonetizedMessagingFanCenterEngine.getInstance().runDemonstrationLab()));",
    ],
    cwd=str(ROOT),
    text=True,
    encoding="utf-8",
)
lab = json.loads(lab_raw)

arch_md = """# FASE 113 — PREMIUM MESSAGING ARCHITECTURE (94.0)

## 1. Matriz de Ingeniería Inversa Funcional (Legítima)
| REFERENCIA | FUNCIÓN OBSERVADA | BENEFICIO | LIMITACIÓN | ADAPTACIÓN ORIGINAL |
|---|---|---|---|---|
| OnlyFans / Fanvue | Bandeja con filtros + Mensajes PPV | Monetización directa 1-a-1 | Lectura poco segmentada sin CRM | Bandeja 3 columnas con etiquetas privadas, respuestas rápidas y PPV canónico |
| Telegram / Discord | Respuestas rápidas y estados de entrega | Velocidad de respuesta | Sin paywall PPV nativo | `DELIVERED` + `QuickReplyTemplate113` + `MessagePurchase113` |

## 2. Reutilización
- Reutiliza `RealtimeChatCommunicationEngine` (Fase 108), `PremiumMediaVaultEngine` (Fase 112), `CreatorSocialSubscriptionEngine` (Fase 111), `CreatorStreamingWorkspaceEngine` (Fase 110) y `TrustSafetyModerationCenterEngine` (Fase 107).
"""

ppv_md = """# FASE 113 — MESSAGE PPV ENTITLEMENTS (94.0)

- Flujo: `MODELO -> PPV MSG (PRECIO CANÓNICO) -> PREVIEW SIN signedMediaUrl -> COMPRA SANDBOX IDEMPOTENTE -> DESBLOQUEO`.
- Precio manipulado desde navegador es ignorado; el backend usa `msg.ppvPriceTokens`.
- Pago fallido (`402 PAYMENT_FAILED`) mantiene el mensaje bloqueado.
"""

fan_md = """# FASE 113 — FAN RELATIONSHIP MODULE (94.0)

- Etiquetas privadas (`setConversationLabels`), favoritos, respuestas rápidas (`saveQuickReply`) y promociones (`sendPromoBroadcast`) respetando bloqueos bidireccionales (`skippedBlockedCount`).
- Prohibida lectura indiscriminada por `STUDIO`, `MODERATOR` o `ADMIN` (`403 FORBIDDEN_PRIVATE_CONVERSATION`).
"""

matrix_csv = """action,MODEL,STUDIO,VIEWER,MODERATOR,ADMIN,SUPER_ADMIN
send_private_msg,OWN_PAIR,DENY_PRIVATE_FAN,OWN_PAIR,DENY_PRIVATE_FAN,DENY_PRIVATE_FAN,DENY_PRIVATE_FAN
send_ppv_msg,OWN_IN_POLICY,DENY_403,DENY_403,DENY_403,DENY_403,DENY_403
purchase_ppv_msg,NO,NO,RECIPIENT_18_PLUS_SANDBOX,NO,NO,NO
config_ppv_limits_flags,DENY_403,DENY_403,DENY_403,DENY_403,YES,YES
enable_broadcast_global,DENY_403,DENY_403,DENY_403,DENY_403,EXPLICIT_PERM,EXCLUSIVE_LOCK
"""

csv_lines = ["scenario_id,role,title,passed"]
for sc in lab["scenarios"]:
    title = sc["title"].replace('"', "'")
    csv_lines.append(f'{sc["id"]},{sc["role"]},"{title}",{str(sc["passed"]).lower()}')
sec_csv = "\n".join(csv_lines) + "\n"

blockers_md = """# FASE 113 — BLOCKERS
- `NOT READY FOR PRODUCTION (BLOCKED)`
- `realMoneyEnabled = false` (compras PPV de mensajes en modo sandbox).
- `broadcastEnabled = false`, `resolutionSelectionEnabled = false`, máx `1920x1080`.
"""

report_md = f"""# FASE 113 — FINAL REPORT (MONETIZED MESSAGING & FAN CENTER 94.0)
- **Fase**: 113 (`D251`) | **Versión**: `94.0`
- **Laboratorio**: `{lab['passedCount']}/{lab['totalScenarios']}` (`all12ScenariosPassed: {str(lab['all12ScenariosPassed']).lower()}`)
- **Condiciones Heredadas**: `broadcastEnabled={str(lab['broadcastEnabled']).lower()}`, `resolutionSelectionEnabled={str(lab['resolutionSelectionEnabled']).lower()}`, `maxResolution={lab['maxResolution']}`, `realMoneyEnabled={str(lab['realMoneyEnabled']).lower()}`.
- **UI**: `#view-monetized-messaging` en `platform_showcase.html` e `index.html` con paridad binaria.
"""

files = {
    "FASE_113_PREMIUM_MESSAGING_ARCHITECTURE.md": arch_md,
    "FASE_113_MESSAGE_PPV_ENTITLEMENTS.md": ppv_md,
    "FASE_113_FAN_RELATIONSHIP_MODULE.md": fan_md,
    "FASE_113_ROLE_PERMISSION_MATRIX.csv": matrix_csv,
    "FASE_113_SECURITY_TEST_RESULTS.csv": sec_csv,
    "FASE_113_BLOCKERS.md": blockers_md,
    "FASE_113_FINAL_REPORT.md": report_md,
}
for name, txt in files.items():
    (ROOT / name).write_text(txt, encoding="utf-8")
    (ROOT / "docs" / name).write_text(txt, encoding="utf-8")
print(f"GENERATED_FASE_113_DELIVERABLES_OK (lab={lab['passedCount']}/{lab['totalScenarios']})")
