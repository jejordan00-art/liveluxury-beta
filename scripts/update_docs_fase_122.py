from pathlib import Path

ps_path = Path("docs/PROJECT_STATE.md")
ps = ps_path.read_text(encoding="utf-8")
lines = ps.splitlines()

new_top = [
    "# Estado del proyecto",
    "",
    "Fase actual: **122 (FINALIZADA — AI PLATFORM ADVANCED AUTOMATED TESTING, CONTROLLED SELF-HEALING WORKFLOWS, CONTINUOUS QUALITY & ENTERPRISE STABILITY CENTER 103.0)**. Subtarea completada: **122 (Continuous Quality & Controlled Self-Healing 103.0 - D260)**. Subtarea siguiente: **NINGUNA (Detenerse antes de la siguiente subtarea)**. Estado: **COMPLETADO EN STAGING / SANDBOX (213 Archivos .test.ts Inventariados, Autorreparación Controlada por 3 Niveles de Riesgo con Bloqueo 403 ante Cambios Críticos Autónomos de IA, Selección Inteligente de Pruebas, 8/8 Checks + Regresiones Fases 118–121, broadcastEnabled=false, Máx 1080p, realMoneyEnabled=false | Producción Comercial mantenida en BLOCKED / NOT READY FOR COMMERCIAL PRODUCTION — 1,777 tests pasando)**.",
    "",
    "Alcance: Plataforma global consolidada SSOT (Fases 0–122) culminando con `ContinuousQualitySelfHealingEngine` 103.0 (Fase 122, D260) sobre Fases 110–121 sin duplicar suites ni motores críticos.",
    "",
    "Acciones realizadas en Fase 122 — Continuous Quality & Controlled Self-Healing Center 103.0 (D260):",
    "- Implementación de `ContinuousQualitySelfHealingEngine` en `apps/api/src/continuous-quality/continuous-quality-engine.ts` (`2/2` unit tests y `8/8` checks en `continuous-quality-engine.test.ts`), endpoints REST `/api/v1/continuous-quality/*` en `apps/api/src/main.ts` (`254/254` pruebas HTTP en `main.test.ts`) e interfaz `#view-continuous-quality` (`f122-*`) en `platform_showcase.html` + `index.html` (paridad binaria 100%).",
    "- **Autorreparación Controlada y Regresión Continua:** política de 3 niveles (`LOW_RISK` validado en rama aislada, `MEDIUM_RISK` en `PENDING_REVIEW`, `CRITICAL_RISK` bloqueando con `HTTP 403` aprobación autónoma de IA y exigiendo `SUPER_ADMIN`), selección inteligente de pruebas de seguridad (`selectSmartTests`), Copiloto 103.0 (`403` ante cambios críticos autónomos/`4K`/producción), `broadcastEnabled=false` y máx `1920x1080`.",
    "- **Verificación Total:** **1,777 pruebas automatizadas aprobadas** (`1,772` Node.js en 147 suites + `5` Python IA, `0` fallos), E2E en navegador real (`1440×900` y `390×844` con `0` errores de consola y `0` desbordamiento horizontal) y 8 entregables generados en raíz y `docs/`.",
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
d260 = """
## D260: Fase 122 — AI Platform Advanced Automated Testing, Controlled Self-Healing Workflows & Continuous Quality Center 103.0
- Implementado `ContinuousQualitySelfHealingEngine` (`apps/api/src/continuous-quality/continuous-quality-engine.ts`) con inventario real de `213` archivos `.test.ts`, selección inteligente de suites (`selectSmartTests`), política de autorreparación en 3 niveles (`LOW_RISK` aislado, `MEDIUM_RISK` revisión obligatoria, `CRITICAL_RISK` bloqueo `403` a IA y aprobación exclusiva `SUPER_ADMIN`) y Copiloto 103.0 (`403` ante cambios críticos autónomos/`4K`/producción).
- Conservados los invariantes de Fases 110–121: `broadcastEnabled = false`, `resolutionSelectionEnabled = false`, máximo `1920x1080` (`1080p`), `realMoneyEnabled = false` y bloqueo superior `SUPER_ADMIN`.
- Verificado con 1,777 pruebas totales (1,772 Node.js en 147 suites incluyendo 254 HTTP tests en `main.test.ts` + 5 Python IA), 8/8 checks de autorreparación controlada y E2E en navegador desktop (`1440x900`) y móvil (`390x844`) sobre `#view-continuous-quality` (`0` errores de consola, `0` overflow horizontal).
- Estado comercial: `NOT READY FOR COMMERCIAL PRODUCTION (BLOCKED)` | Staging/Sandbox `READY FOR LIMITED PILOT`. Detenido antes de Fase 123 según Regla 10.
"""
if "## D260:" not in dec:
    dec_path.write_text(dec.rstrip() + "\n" + d260.lstrip(), encoding="utf-8")

print("UPDATED_DOCS_FASE_122_OK")
