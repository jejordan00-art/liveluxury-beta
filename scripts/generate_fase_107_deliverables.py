from pathlib import Path
import json
import subprocess

ROOT = Path(r"d:/proyectos/webcams")

# Collect live 28-scenario lab output from TS engine
lab_raw = subprocess.check_output(
    [
        "node",
        "--experimental-strip-types",
        "-e",
        "import { TrustSafetyModerationCenterEngine } from './apps/api/src/trust-safety-ops/trust-safety-ops-engine.ts'; console.log(JSON.stringify(TrustSafetyModerationCenterEngine.getInstance().runDemonstrationLab()));",
    ],
    cwd=str(ROOT),
    text=True,
    encoding="utf-8",
)
lab = json.loads(lab_raw)

arch_md = """# FASE 107 — AI PLATFORM ADVANCED TRUST & SAFETY OPERATIONS 88.0 ARCHITECTURE

## 1. Integración Canónica (Sin Duplicación)
- **Motor Principal**: `TrustSafetyModerationCenterEngine` (`apps/api/src/trust-safety-ops/trust-safety-ops-engine.ts`).
- **Reutilización Directa**:
  - `ProductionHardeningSuperAdminEngine` (RBAC/ABAC `CanonicalRole82`, flags `broadcast_enabled=false`, `broadcast_resolution_selection_enabled=false`, tope `1920x1080`).
  - `IdentityOnboardingComplianceEngine` (KYC/KYB, mayoría de edad 18+, consentimiento).
  - `duplicatesTrustSafetyOrChat: false`, `realMoneyEnabled: false`.

## 2. Capacidades Implementadas
1. **Cola de Incidentes y Denuncias (10 Estados)**: `NEW -> TRIAGED -> ASSIGNED -> UNDER_REVIEW -> WAITING_FOR_INFORMATION -> ESCALATED -> ACTION_REQUIRED -> RESOLVED -> APPEALED -> CLOSED`.
2. **Sanciones en Sala y Globales**:
   - `MUTE` con expiración automática y bloqueo efectivo en `evaluateChatMessage`.
   - `ROOM_BAN` limitado a sala propia (`MODEL`) o estudio propio (`STUDIO`); `403` fuera de alcance.
   - `GLOBAL_SUSPENSION` / `GLOBAL_BAN` exclusivos de `ADMIN` / `SUPER_ADMIN`.
3. **Anti-Spam, Filtros y Contenido No Consensual**:
   - Rate limit deslizante (`> 5` mensajes en 10s).
   - Filtros configurables (`FLAG`, `BLOCK`, `AUTO_MUTE`).
   - Restricción global inmediata de contenido no consensual (`restrictNonConsensualContent`).
4. **Apelaciones, Auditoría y Copiloto 88.0**:
   - Flujo trazable de apelaciones con resolución exclusiva de `ADMIN` / `SUPER_ADMIN`.
   - Auditoría inmutable en memoria con acceso restringido a staff de moderación.
   - `Copilot 88.0` estrictamente asesor (`advisoryOnly: true`, `executed: false`) con bloqueo `403` a comandos prohibidos.
"""

workflow_md = """# FASE 107 — MODERATION & INCIDENT RESPONSE WORKFLOW (88.0)

## Estados Oficiales del Caso (10 Estados)
1. `NEW` -> `TRIAGED` | `ASSIGNED` | `ESCALATED` | `CLOSED`
2. `TRIAGED` -> `ASSIGNED` | `UNDER_REVIEW` | `ESCALATED` | `RESOLVED` | `CLOSED`
3. `ASSIGNED` -> `UNDER_REVIEW` | `WAITING_FOR_INFORMATION` | `ESCALATED` | `ACTION_REQUIRED` | `RESOLVED`
4. `UNDER_REVIEW` -> `WAITING_FOR_INFORMATION` | `ESCALATED` | `ACTION_REQUIRED` | `RESOLVED`
5. `WAITING_FOR_INFORMATION` -> `UNDER_REVIEW` | `ESCALATED` | `RESOLVED` | `CLOSED`
6. `ESCALATED` -> `UNDER_REVIEW` | `ACTION_REQUIRED` | `RESOLVED`
7. `ACTION_REQUIRED` -> `RESOLVED` | `ESCALATED` | `CLOSED`
8. `RESOLVED` -> `APPEALED` | `CLOSED`
9. `APPEALED` -> `UNDER_REVIEW` | `RESOLVED` | `CLOSED`
10. `CLOSED` (estado terminal)

## Reglas Automáticas
- Categorías `UNDERAGE_SUSPECTED` y `NON_CONSENSUAL_CONTENT` escalan automáticamente a `CRITICAL` / `ESCALATED`.
- Transiciones inválidas retornan `409 INVALID_CASE_TRANSITION`.
- Roles no autorizados (`VIEWER`, `MODEL`, `STUDIO`) reciben `403 FORBIDDEN_CASE_TRANSITION`.
"""

matrix_csv = """role,create_case,view_cases,room_mute_ban,global_sanction,transition_case,restrict_nc_content,config_filters,resolve_appeals,audit_trail,broadcast_enable
VIEWER,ALLOW,OWN_ONLY,DENY_403,DENY_403,DENY_403,DENY_403,DENY_403,DENY_403,DENY_403,DENY_403
MODEL,ALLOW,OWN_ROOM_OR_REPORTED,OWN_ROOM_ONLY,DENY_403,DENY_403,DENY_403,DENY_403,DENY_403,DENY_403,DENY_403
STUDIO,ALLOW,OWN_STUDIO_ONLY,OWN_STUDIO_ONLY,DENY_403,DENY_403,DENY_403,DENY_403,DENY_403,DENY_403,DENY_403
MODERATOR,ALLOW,ALL,ALLOW,DENY_403,ALLOW,ALLOW,DENY_403,DENY_403,ALLOW,DENY_403
ADMIN,ALLOW,ALL,ALLOW,ALLOW,ALLOW,ALLOW,ALLOW,ALLOW,ALLOW,DENY_403
SUPER_ADMIN,ALLOW,ALL,ALLOW,ALLOW,ALLOW,ALLOW,ALLOW,ALLOW,ALLOW,EXCLUSIVE_SUPER_ADMIN
"""

csv_lines = ["scenario_id,role,title,passed,detail"]
for sc in lab["scenarios"]:
    title = sc["title"].replace('"', "'")
    detail = sc["detail"].replace('"', "'")
    csv_lines.append(f'{sc["id"]},{sc["role"]},"{title}",{str(sc["passed"]).lower()},"{detail}"')
sec_csv = "\n".join(csv_lines) + "\n"

blockers_md = """# FASE 107 — BLOCKERS & PRODUCTION GATES

- **Estado de Producción**: `NOT READY FOR PRODUCTION (BLOCKED)` (coherente con Fases 100–106).
- **Bloqueadores Externos / Gobernanza Activos**:
  1. `broadcast_enabled = false` y `broadcast_resolution_selection_enabled = false` (activación exclusiva `SUPER_ADMIN`, tope `1920x1080`).
  2. `realMoneyEnabled = false` (sin dinero real ni países habilitados sin aprobación).
  3. Proveedores externos KYC/KYB, pasarelas de pago reales y WebRTC/SFU productivo pendientes de credenciales y aprobación legal.
  4. `ffmpeg` no instalado en el host local.
"""

report_md = f"""# FASE 107 — FINAL REPORT (TRUST & SAFETY OPERATIONS 88.0)

- **Fase**: 107 (`D245`)
- **Versión**: `88.0`
- **Escenarios de Laboratorio**: `{lab["passedCount"]}/{lab["totalScenarios"]}` (`all28ScenariosPassed: {str(lab["all28ScenariosPassed"]).lower()}`)
- **Condiciones Heredadas**: `broadcastEnabled={str(lab["broadcastEnabled"]).lower()}`, `broadcastResolutionSelectionEnabled={str(lab["broadcastResolutionSelectionEnabled"]).lower()}`, `maxResolution={lab["maxResolution"]}`, `realMoneyEnabled={str(lab["realMoneyEnabled"]).lower()}`, `duplicatesTrustSafetyOrChat={str(lab["duplicatesTrustSafetyOrChat"]).lower()}`
- **Endpoints Montados**: `/api/v1/trust-safety-ops/*` (`overview`, `cases`, `cases/transition`, `sanctions/mute`, `sanctions/room-ban`, `sanctions/global`, `sanctions`, `content/restrict`, `filters`, `chat/evaluate`, `appeals`, `appeals/resolve`, `audit`, `copilot`, `demonstration`)
- **UI**: `#view-trust-safety-ops` en `platform_showcase.html` e `index.html` con paridad binaria.
"""

files = {
    "FASE_107_TRUST_SAFETY_ARCHITECTURE.md": arch_md,
    "FASE_107_MODERATION_WORKFLOW.md": workflow_md,
    "FASE_107_ROLE_PERMISSION_MATRIX.csv": matrix_csv,
    "FASE_107_SECURITY_TEST_RESULTS.csv": sec_csv,
    "FASE_107_BLOCKERS.md": blockers_md,
    "FASE_107_FINAL_REPORT.md": report_md,
}

for name, content in files.items():
    (ROOT / name).write_text(content, encoding="utf-8")
    (ROOT / "docs" / name).write_text(content, encoding="utf-8")

print(f"GENERATED_6_DELIVERABLES_OK (lab={lab['passedCount']}/{lab['totalScenarios']})")
