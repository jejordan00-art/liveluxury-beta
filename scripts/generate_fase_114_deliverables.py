from pathlib import Path
import json
import subprocess

ROOT = Path(r"d:/proyectos/webcams")
lab_raw = subprocess.check_output(
    [
        "node",
        "--experimental-strip-types",
        "-e",
        "import { SubscriptionsVipBillingEngine } from './apps/api/src/subscriptions-billing/subscriptions-billing-engine.ts'; console.log(JSON.stringify(SubscriptionsVipBillingEngine.getInstance().runDemonstrationLab()));",
    ],
    cwd=str(ROOT),
    text=True,
    encoding="utf-8",
)
lab = json.loads(lab_raw)

arch_md = """# FASE 114 — SUBSCRIPTION ARCHITECTURE (95.0)
| REFERENCIA | FUNCIÓN PÚBLICA | VENTAJA | LIMITACIÓN | IMPLEMENTACIÓN ORIGINAL |
|---|---|---|---|---|
| OnlyFans / Patreon | Niveles FREE/MONTHLY/VIP + promos | Claridad de conversión | Sin sala webcam integrada | `SubscriptionsVipBillingEngine` reutilizando `CreatorSocialSubscriptionEngine` |
"""

ben_md = """# FASE 114 — MEMBERSHIP BENEFITS & BADGES (95.0)
- Niveles `FREE`, `MONTHLY`, `VIP` con separación explícita `includesPpv: false`.
- Insignias comerciales (`COMMERCIAL_VIP_PLATINUM`, `SUB_MONTHLY`) separadas de verificación de identidad KYC.
"""

rec_md = """# FASE 114 — RECURRING BILLING & CANCELLATIONS (95.0)
- Ciclo: `PENDING`, `ACTIVE`, `PAST_DUE`, `PAYMENT_FAILED`, `CANCELED`, `EXPIRED`, `SUSPENDED`, `REFUNDED`.
- Exige `recurringConsent: true` (`400 RECURRING_CONSENT_REQUIRED`), soporta renovación idempotente, cancelación sin fricción y expiración por reloj.
"""

rev_md = """# FASE 114 — CREATOR REVENUE & COMMISSION SPLITS (95.0)
- Reparto versionado: Plataforma 20%, Estudio vinculado contractual (ej. 10%), Neto Creador (70%).
- `realMoneyEnabled: false` (tokens sandbox). Estudios no vinculados reciben `403 FORBIDDEN_UNLINKED_STUDIO_REVENUE`.
"""

matrix_csv = """action,MODEL,STUDIO,VIEWER,MODERATOR,ADMIN,SUPER_ADMIN
manage_own_plans,YES,DELEGATED_ONLY,DENY_403,DENY_403,YES,YES
checkout_renew_cancel,NO,NO,AGE_18_PLUS_SANDBOX,NO,NO,NO
view_revenue_split,OWN_ONLY,LINKED_CONTRACT_ONLY,DENY_403,DENY_403,YES,YES
refund_subscription,DENY_403,DENY_403,DENY_403,DENY_403,YES,YES
toggle_billing_flags,DENY_403,DENY_403,DENY_403,DENY_403,YES,YES
"""

csv_lines = ["scenario_id,role,title,passed"]
for sc in lab["scenarios"]:
    title = sc["title"].replace('"', "'")
    csv_lines.append(f'{sc["id"]},{sc["role"]},"{title}",{str(sc["passed"]).lower()}')
test_csv = "\n".join(csv_lines) + "\n"

blockers_md = """# FASE 114 — BLOCKERS
- `NOT READY FOR PRODUCTION (BLOCKED)`
- `realMoneyEnabled = false` (facturación recurrente en sandbox).
- `broadcastEnabled = false`, `resolutionSelectionEnabled = false`, máx `1920x1080`.
"""

report_md = f"""# FASE 114 — FINAL REPORT (SUBSCRIPTIONS, VIP & BILLING 95.0)
- **Fase**: 114 (`D252`) | **Versión**: `95.0`
- **Laboratorio**: `{lab['passedCount']}/{lab['totalScenarios']}` (`all10ScenariosPassed: {str(lab['all10ScenariosPassed']).lower()}`)
- **Condiciones Heredadas**: `broadcastEnabled={str(lab['broadcastEnabled']).lower()}`, `resolutionSelectionEnabled={str(lab['resolutionSelectionEnabled']).lower()}`, `maxResolution={lab['maxResolution']}`, `realMoneyEnabled={str(lab['realMoneyEnabled']).lower()}`.
- **UI**: `#view-subscriptions-billing` en `platform_showcase.html` e `index.html` con paridad binaria.
"""

files = {
    "FASE_114_SUBSCRIPTION_ARCHITECTURE.md": arch_md,
    "FASE_114_MEMBERSHIP_BENEFITS.md": ben_md,
    "FASE_114_RECURRING_BILLING.md": rec_md,
    "FASE_114_CREATOR_REVENUE.md": rev_md,
    "FASE_114_ROLE_PERMISSION_MATRIX.csv": matrix_csv,
    "FASE_114_TEST_RESULTS.csv": test_csv,
    "FASE_114_BLOCKERS.md": blockers_md,
    "FASE_114_FINAL_REPORT.md": report_md,
}
for name, txt in files.items():
    (ROOT / name).write_text(txt, encoding="utf-8")
    (ROOT / "docs" / name).write_text(txt, encoding="utf-8")
print(f"GENERATED_FASE_114_DELIVERABLES_OK (lab={lab['passedCount']}/{lab['totalScenarios']})")
