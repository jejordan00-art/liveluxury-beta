from pathlib import Path

ps_path = Path("docs/PROJECT_STATE.md")
ps = ps_path.read_text(encoding="utf-8")
lines = ps.splitlines()

new_top = [
    "# Estado del proyecto",
    "",
    "Fase actual: **121 (FINALIZADA — AI PLATFORM POST-DEVELOPMENT INTELLIGENT AUDIT, AUTOMATED BUG REMEDIATION, ENTERPRISE OPTIMIZATION & SIX-ROLE FUNCTIONAL COMPLETION CENTER 102.0)**. Subtarea completada: **121 (Post-Development Audit & Bug Remediation 102.0 - D259)**. Subtarea siguiente: **NINGUNA (Detenerse antes de la siguiente subtarea)**. Estado: **COMPLETADO EN STAGING / SANDBOX (57 Handlers onclick Legacy Remediados -> 0/791 Faltantes, 125 Vistas Verificadas con missing_views=[], 6/6 Checks de Regresión + 6 Roles, broadcastEnabled=false, Máx 1080p, realMoneyEnabled=false | Producción Comercial mantenida en BLOCKED / NOT READY FOR COMMERCIAL PRODUCTION — 1,774 tests pasando)**.",
    "",
    "Alcance: Plataforma global consolidada SSOT (Fases 0–121) culminando con `PostDevelopmentAuditRemediationEngine` 102.0 (Fase 121, D259) sobre Fases 110–120 sin duplicar motores y corrigiendo 57 handlers `onclick` legacy en `platform_showcase.html` + `index.html`.",
    "",
    "Acciones realizadas en Fase 121 — Post-Development Audit & Bug Remediation Center 102.0 (D259):",
    "- Implementación de `PostDevelopmentAuditRemediationEngine` en `apps/api/src/post-dev-audit/post-dev-audit-engine.ts` (`2/2` unit tests y `6/6` checks en `post-dev-audit-engine.test.ts`), endpoints REST `/api/v1/post-dev-audit/*` en `apps/api/src/main.ts` (`253/253` pruebas HTTP en `main.test.ts`) e interfaz `#view-post-dev-audit` (`f121-*`) en `platform_showcase.html` + `index.html` (paridad binaria 100%).",
    "- **Remediación Real (`BUG-121-001`):** puente de recuperación seguro en `platform_showcase.html` + `index.html` conectando los 57 handlers `onclick` legacy faltantes (`missing_onclick_fns` reducido de `57` a `0` sobre `791` handlers y `missing_views: []` sobre `125` vistas), respetando `realMoneyEnabled=false`, `broadcastEnabled=false`, máx `1920x1080` y rechazo `403` ante mutaciones arbitrarias.",
    "- **Verificación Total:** **1,774 pruebas automatizadas aprobadas** (`1,769` Node.js en 147 suites + `5` Python IA, `0` fallos), E2E en navegador real (`1440×900` y `390×844` con `0` errores de consola y `0` desbordamiento horizontal) y 8 entregables generados en raíz y `docs/`.",
    "",
]

body_start = 2
for i, l in enumerate(lines):
    if l.startswith("Acciones realizadas en Fase"):
        body_start = i
        break

ps_path.write_text("\n".join(new_top + lines[body_start:]) + "\n", encoding="utf-8")

dec_path = Path("docs/DECISIONS.md")
dec = dec_path.read_text(encoding="utf-8")
d259 = """
## D259: Fase 121 — AI Platform Post-Development Intelligent Audit, Automated Bug Remediation & Six-Role Completion Center 102.0
- Implementado `PostDevelopmentAuditRemediationEngine` (`apps/api/src/post-dev-audit/post-dev-audit-engine.ts`) consolidando auditoría post-desarrollo sobre Fases 110–120, registro real de bugs (`BUG-121-001..003`) y Copiloto 102.0 (`403` ante cierre sin pruebas o activación de dinero real/4K/transmisión).
- Remediados los 57 handlers `onclick` legacy faltantes en `platform_showcase.html` e `index.html` mediante puente seguro conectado a APIs reales (`missing_onclick_fns: []` sobre `791` handlers; `missing_views: []` sobre `125` vistas; paridad binaria 100%).
- Verificado con 1,774 pruebas totales (1,769 Node.js en 147 suites incluyendo 253 HTTP tests en `main.test.ts` + 5 Python IA), 6/6 checks de regresión y E2E en navegador desktop (`1440x900`) y móvil (`390x844`) sobre `#view-post-dev-audit` (`0` errores de consola, `0` overflow horizontal).
- Estado comercial: `NOT READY FOR COMMERCIAL PRODUCTION (BLOCKED)` | Staging/Sandbox `READY FOR LIMITED PILOT`. Detenido antes de Fase 122 según Regla 10.
"""
if "## D259:" not in dec:
    dec_path.write_text(dec.rstrip() + "\n" + d259.lstrip(), encoding="utf-8")

print("UPDATED_DOCS_FASE_121_OK")
