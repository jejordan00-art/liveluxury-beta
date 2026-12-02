from pathlib import Path
import json
import subprocess

ROOT = Path(r"d:/proyectos/webcams")
lab_raw = subprocess.check_output(
    [
        "node",
        "--experimental-strip-types",
        "-e",
        "import { CreatorSocialSubscriptionEngine } from './apps/api/src/creator-social/creator-social-engine.ts'; console.log(JSON.stringify(CreatorSocialSubscriptionEngine.getInstance().runDemonstrationLab()));",
    ],
    cwd=str(ROOT),
    text=True,
    encoding="utf-8",
)
lab = json.loads(lab_raw)

arch_md = """# FASE 111 — CREATOR SOCIAL & SUBSCRIPTION ARCHITECTURE (92.0)

## 1. Matriz de Ingeniería Inversa Funcional (Legítima)
| REFERENCIA | FUNCIONALIDAD PÚBLICA | BENEFICIO | LIMITACIÓN | DISEÑO ORIGINAL | MÓDULO |
|---|---|---|---|---|---|
| OnlyFans / Fanvue | Feed mixto (Público, Suscriptores, PPV) | Conversión clara sin salir del perfil | Separación frecuente de streaming | Perfil social + sala webcam unificados bajo una misma cuenta | `CreatorSocialSubscriptionEngine` + `#view-creator-social` |
| Patreon | Niveles/planes mensuales con beneficios | Precios transparentes y cancelación clara | No integra sala en vivo nativa | Planes `SANDBOX_TOKENS` con vigencia 30 días y cancelación | `subscribeSandbox` / `cancelSubscription` |

## 2. Reutilización
- Reutiliza `ProductionHardeningSuperAdminEngine`, `CreatorStreamingWorkspaceEngine`, `TrustSafetyModerationCenterEngine` y `CreatorPublicProfileCenterEngine` (`duplicatesLedgerOrAuth: false`).
"""

ent_md = """# FASE 111 — SUBSCRIPTION ENTITLEMENTS & SANDBOX CHECKOUT (92.0)

- **Seguir ≠ Suscribirse**: `followCreator` solo habilita `FOLLOWERS`; `SUBSCRIBERS` exige `ACTIVE` entitlement con `expiresAt > now`.
- **Checkout Sandbox**: `subscribeSandbox` y `unlockPpvPost` validan edad 18+, confirmación explícita e idempotencia (`idempotencyKey`), repartiendo 80% neto creador / 20% plataforma sin dinero real (`realMoneyEnabled: false`).
- **Ciclo**: `PENDING`, `ACTIVE`, `CANCELED`, `EXPIRED`, `PAYMENT_FAILED`, `REFUNDED`, `SUSPENDED`.
"""

sec_md = """# FASE 111 — EXCLUSIVE CONTENT SECURITY (92.0)

- **Visibilidad Backend**: `PUBLIC`, `FOLLOWERS`, `SUBSCRIBERS`, `PAY_PER_VIEW`, `PRIVATE_DRAFT`, `UNDER_REVIEW`, `ARCHIVED`.
- **Sin fuga de URLs**: `signedMediaUrl` es `null` cuando `unlocked === false` (sin confiar en blur CSS).
- **Anti-XSS / Anti-Malware**: títulos/textos con `<script>` o `javascript:` retornan `422 XSS_PAYLOAD_REJECTED`; extensiones ejecutables retornan `422 INVALID_MEDIA_TYPE`.
- **Delegación de Estudio**: `STUDIO` con delegación solo prepara `DRAFT` (`403` si intenta `PUBLISHED` o estudio ajeno).
"""

matrix_csv = """action,MODEL,STUDIO,VIEWER,MODERATOR,ADMIN,SUPER_ADMIN
follow_creator,YES,SCOPED,AGE_18_PLUS,YES,YES,YES
subscribe_or_unlock_ppv,NO,NO,AGE_18_PLUS_SANDBOX,NO,NO,NO
create_publish_post,OWN_KYC_18_PLUS,DELEGATED_DRAFT_ONLY,DENY_403,DENY_403,AUTHORIZED,AUTHORIZED
view_creator_earnings,OWN_ONLY,CONTRACT_SCOPED,DENY_403,DENY_403,YES,YES
toggle_social_feature_flags,DENY_403,DENY_403,DENY_403,DENY_403,YES,YES
enable_broadcast_global,DENY_403,DENY_403,DENY_403,DENY_403,EXPLICIT_PERM_IF_UNLOCKED,EXCLUSIVE_LOCK
"""

csv_lines = ["scenario_id,role,title,passed"]
for sc in lab["scenarios"]:
    title = sc["title"].replace('"', "'")
    csv_lines.append(f'{sc["id"]},{sc["role"]},"{title}",{str(sc["passed"]).lower()}')
test_csv = "\n".join(csv_lines) + "\n"

blockers_md = """# FASE 111 — BLOCKERS
- `NOT READY FOR PRODUCTION (BLOCKED)`
- `realMoneyEnabled = false` (suscripciones y PPV operan únicamente con `SANDBOX_TOKENS`).
- `broadcastEnabled = false`, `resolutionSelectionEnabled = false`, máx `1920x1080`.
- Pendiente Fases 112–120 (Bóveda multimedia privada, mensajería de pago, panel global unificado de feature flags y QA final).
"""

report_md = f"""# FASE 111 — FINAL REPORT (CREATOR SUBSCRIPTIONS & SOCIAL FEED 92.0)
- **Fase**: 111 (`D249`) | **Versión**: `92.0`
- **Laboratorio**: `{lab['passedCount']}/{lab['totalScenarios']}` (`all12ScenariosPassed: {str(lab['all12ScenariosPassed']).lower()}`)
- **Condiciones Heredadas**: `broadcastEnabled={str(lab['broadcastEnabled']).lower()}`, `resolutionSelectionEnabled={str(lab['resolutionSelectionEnabled']).lower()}`, `maxResolution={lab['maxResolution']}`, `realMoneyEnabled={str(lab['realMoneyEnabled']).lower()}`.
- **UI**: `#view-creator-social` en `platform_showcase.html` e `index.html` con Design System 2026 y paridad binaria.
"""

files = {
    "FASE_111_CREATOR_SOCIAL_ARCHITECTURE.md": arch_md,
    "FASE_111_SUBSCRIPTION_ENTITLEMENTS.md": ent_md,
    "FASE_111_EXCLUSIVE_CONTENT_SECURITY.md": sec_md,
    "FASE_111_ROLE_PERMISSION_MATRIX.csv": matrix_csv,
    "FASE_111_TEST_RESULTS.csv": test_csv,
    "FASE_111_BLOCKERS.md": blockers_md,
    "FASE_111_FINAL_REPORT.md": report_md,
}
for name, txt in files.items():
    (ROOT / name).write_text(txt, encoding="utf-8")
    (ROOT / "docs" / name).write_text(txt, encoding="utf-8")
print(f"GENERATED_FASE_111_DELIVERABLES_OK (lab={lab['passedCount']}/{lab['totalScenarios']})")
