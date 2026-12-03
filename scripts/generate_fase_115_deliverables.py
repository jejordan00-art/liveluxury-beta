from pathlib import Path
import json
import subprocess

ROOT = Path(r"d:/proyectos/webcams")
lab_raw = subprocess.check_output(
    [
        "node",
        "--experimental-strip-types",
        "-e",
        "import { GlobalAdminCommandCenterEngine } from './apps/api/src/global-admin-command/global-admin-command-engine.ts'; console.log(JSON.stringify(GlobalAdminCommandCenterEngine.getInstance().runDemonstrationLab()));",
    ],
    cwd=str(ROOT),
    text=True,
    encoding="utf-8",
)
lab = json.loads(lab_raw)

arch_md = """# FASE 115 — GLOBAL ADMIN COMMAND ARCHITECTURE (96.0)
- **Motor Principal**: `GlobalAdminCommandCenterEngine` (`apps/api/src/global-admin-command/global-admin-command-engine.ts`).
- **Reutilización**: `ProductionHardeningSuperAdminEngine`, `CreatorStreamingWorkspaceEngine`, `CreatorSocialSubscriptionEngine`, `PremiumMediaVaultEngine`, `MonetizedMessagingFanCenterEngine` y `SubscriptionsVipBillingEngine` (`duplicatesAdminOrLedgerEngine: false`).
"""

reg_csv = """module_id,name,category,initial_status,required_permission
mod-broadcast-global,Global Broadcast Capability,STREAMING,DISABLED,broadcast.manage_global
mod-obs-studio,OBS Studio & Broadcast Workspace,STREAMING,ENABLED,studio.manage
mod-chat-ops,Real-Time Chat & WebSockets,COMMUNICATION,ENABLED,chat.manage
mod-monetized-msg,Monetized Private Messaging & PPV Chat,COMMUNICATION,ENABLED,chat.manage
mod-creator-social,Creator Social Feed & Profiles,CONTENT,ENABLED,content.manage
mod-media-vault,Premium Media Vault & PPV Albums,CONTENT,ENABLED,content.manage
mod-subscriptions-billing,Subscriptions VIP & Recurring Billing,MONETIZATION,ENABLED,subscriptions.manage
mod-trust-safety,Trust & Safety Moderation Center,SAFETY,ENABLED,moderation.manage
mod-real-payments-prod,Production Real-Money Payouts & Providers,FINANCE,BLOCKED,super_admin.only
"""

ff_md = """# FASE 115 — FEATURE FLAG PERMISSIONS & BROADCAST GOVERNANCE (96.0)
- `broadcast.manage_global`: permite al `ADMIN` autorizado habilitar/deshabilitar globalmente la transmisión en staging sin encender cámaras ni emisiones individuales.
- `broadcast.security_lock`: exclusivo de `SUPER_ADMIN`; si está activo, bloquea (`403`) cualquier intento del `ADMIN` de habilitar transmisiones.
- Validación de dependencias (`409 MISSING_DEPENDENCY`) y bloqueo de PSP productivo no aprobado (`409 MISSING_APPROVED_PROVIDER`).
"""

matrix_csv = """action,MODEL,STUDIO,VIEWER,MODERATOR,ADMIN,SUPER_ADMIN
view_module_registry,DENY_403,DENY_403,DENY_403,DENY_403,YES,YES
toggle_operational_module,DENY_403,DENY_403,DENY_403,DENY_403,YES,YES
toggle_global_broadcast,DENY_403,DENY_403,DENY_403,DENY_403,EXPLICIT_PERM_IF_UNLOCKED,YES
manage_security_lock,DENY_403,DENY_403,DENY_403,DENY_403,DENY_403,EXCLUSIVE
read_global_audit,DENY_403,DENY_403,DENY_403,DENY_403,YES,YES
"""

csv_lines = ["scenario_id,role,title,passed"]
for sc in lab["scenarios"]:
    title = sc["title"].replace('"', "'")
    csv_lines.append(f'{sc["id"]},{sc["role"]},"{title}",{str(sc["passed"]).lower()}')
sec_csv = "\n".join(csv_lines) + "\n"

blockers_md = """# FASE 115 — BLOCKERS
- `NOT READY FOR PRODUCTION (BLOCKED)`
- `mod-broadcast-global` en `DISABLED` (`broadcastEnabled=false`, máx `1920x1080`).
- `mod-real-payments-prod` en `BLOCKED` (`realMoneyEnabled=false`, pendiente PSP aprobado).
"""

report_md = f"""# FASE 115 — FINAL REPORT (GLOBAL ADMIN COMMAND CENTER 96.0)
- **Fase**: 115 (`D253`) | **Versión**: `96.0`
- **Laboratorio**: `{lab['passedCount']}/{lab['totalScenarios']}` (`all12ScenariosPassed: {str(lab['all12ScenariosPassed']).lower()}`)
- **Condiciones Heredadas**: `broadcastEnabled={str(lab['broadcastEnabled']).lower()}`, `resolutionSelectionEnabled={str(lab['resolutionSelectionEnabled']).lower()}`, `maxResolution={lab['maxResolution']}`, `realMoneyEnabled={str(lab['realMoneyEnabled']).lower()}`.
- **UI**: `#view-global-admin` en `platform_showcase.html` e `index.html` con paridad binaria.
"""

files = {
    "FASE_115_ADMIN_COMMAND_ARCHITECTURE.md": arch_md,
    "FASE_115_MODULE_REGISTRY.csv": reg_csv,
    "FASE_115_FEATURE_FLAG_PERMISSIONS.md": ff_md,
    "FASE_115_SIX_ROLE_PERMISSION_MATRIX.csv": matrix_csv,
    "FASE_115_SECURITY_TEST_RESULTS.csv": sec_csv,
    "FASE_115_BLOCKERS.md": blockers_md,
    "FASE_115_FINAL_REPORT.md": report_md,
}
for name, txt in files.items():
    (ROOT / name).write_text(txt, encoding="utf-8")
    (ROOT / "docs" / name).write_text(txt, encoding="utf-8")
print(f"GENERATED_FASE_115_DELIVERABLES_OK (lab={lab['passedCount']}/{lab['totalScenarios']})")
