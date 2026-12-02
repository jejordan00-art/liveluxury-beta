from pathlib import Path

ROOT = Path(r"d:/proyectos/webcams")

ps = ROOT / "docs/PROJECT_STATE.md"
t = ps.read_text(encoding="utf-8")
t = (
    t.replace("Fase 106", "Fase 107")
    .replace("D244", "D245")
    .replace("1,729", "1,732")
    .replace("1,724", "1,727")
    .replace("87.0", "88.0")
)
ps.write_text(t, encoding="utf-8")

dec = ROOT / "docs/DECISIONS.md"
dt = dec.read_text(encoding="utf-8").rstrip()
if "## D245:" not in dt:
    dt += """

## D245: Fase 107 — AI Platform Advanced Trust & Safety Operations 88.0
- Implementado `TrustSafetyModerationCenterEngine` (`apps/api/src/trust-safety-ops/trust-safety-ops-engine.ts`) reutilizando `ProductionHardeningSuperAdminEngine` e `IdentityOnboardingComplianceEngine` sin duplicar motores previos (`duplicatesTrustSafetyOrChat: false`).
- Flujo de casos en 10 estados (`NEW -> TRIAGED -> ASSIGNED -> UNDER_REVIEW -> WAITING_FOR_INFORMATION -> ESCALATED -> ACTION_REQUIRED -> RESOLVED -> APPEALED -> CLOSED`), silenciamientos con expiración, bloqueos por sala (`MODEL`/`STUDIO` en alcance), sanciones globales (`ADMIN`/`SUPER_ADMIN`), anti-spam, filtros configurables, restricción de contenido no consensual, apelaciones, auditoría y Copiloto 88.0 solo asesor.
- Verificado con 1,732 pruebas totales (1,727 Node.js en 147 suites + 5 Python IA), 28/28 escenarios de demostración y verificación E2E en navegador desktop (`1440x900`) y móvil (`390x844`) sobre `#view-trust-safety-ops`.
- Estado de producción: `NOT READY FOR PRODUCTION (BLOCKED)` (`broadcast_enabled=false`, `broadcast_resolution_selection_enabled=false`, máx `1920x1080`, `realMoneyEnabled=false`).
"""
    dec.write_text(dt, encoding="utf-8")

print("DOCS_UPDATED_OK")
