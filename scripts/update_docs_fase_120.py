from pathlib import Path

ps_path = Path("docs/PROJECT_STATE.md")
ps = ps_path.read_text(encoding="utf-8")
lines = ps.splitlines()

new_top = [
    "# Estado del proyecto",
    "",
    "Fase actual: **120 (FINALIZADA — AI PLATFORM PRODUCTION READINESS, FINAL SECURITY AUDIT, DEPLOYMENT ORCHESTRATION & CONTROLLED LAUNCH CENTER 101.0)**. Subtarea completada: **120 (Production Readiness & Controlled Launch Center 101.0 - D258)**. Subtarea siguiente: **NINGUNA (Cierre del Plan Principal Fases 0–120)**. Estado: **COMPLETADO EN STAGING / SANDBOX (`READY FOR LIMITED PILOT` en Staging/Sandbox | Producción Comercial mantenida en `BLOCKED` / `NOT READY FOR COMMERCIAL PRODUCTION` por `BLK-79-001`, `BLK-95-001`, `BLK-100-001` y `VULN-118-001` — 1,771 tests pasando)**.",
    "",
    "Alcance: Plataforma global consolidada SSOT (Fases 0–120) culminando con `ProductionReadinessLaunchCenterEngine` 101.0 (Fase 120, D258) sobre Fases 110–119 sin duplicar motores, sin activar pagos reales y sin habilitar emisiones productivas.",
    "",
    "Acciones realizadas en Fase 120 — Production Readiness & Controlled Launch Center 101.0 (D258):",
    "- Implementación de `ProductionReadinessLaunchCenterEngine` en `apps/api/src/production-readiness/production-readiness-launch-engine.ts` (`2/2` unit tests y `8/8` checks de preparación en `production-readiness-launch-engine.test.ts`), endpoints REST `/api/v1/launch-center/*` en `apps/api/src/main.ts` (`252/252` pruebas HTTP en `main.test.ts`) e interfaz `#view-launch-center` (`f120-*`) en `platform_showcase.html` + `index.html` (paridad binaria 100%).",
    "- **Gate Go/No-Go, Backup Drill y Gobernanza:** dictamen oficial honesto `BLOCKED` para producción comercial y `READY FOR LIMITED PILOT` en staging/sandbox; drill aislado de respaldo y restauración con verificación `SHA-256` (`checksumMatched: true`, `productionDataTouched: false`); Copiloto 101.0 rechazando con `HTTP 403` forzar lanzamiento o dinero real; preservación de `broadcastEnabled=false`, `resolutionSelectionEnabled=false`, máximo `1920x1080` y `realMoneyEnabled=false`.",
    "- **Verificación Total:** **1,771 pruebas automatizadas aprobadas** (`1,766` Node.js en 147 suites + `5` Python IA, `0` fallos), E2E en navegador real (`1440×900` y `390×844` con `0` errores de consola y `0` desbordamiento horizontal) y 11 entregables generados en raíz y `docs/`.",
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
d258 = """
## D258: Fase 120 — AI Platform Production Readiness, Final Security Audit, Deployment Orchestration & Controlled Launch Center 101.0
- Implementado `ProductionReadinessLaunchCenterEngine` (`apps/api/src/production-readiness/production-readiness-launch-engine.ts`) consolidando Fases 110–119, Gate Go/No-Go basado en evidencia (`commercialLaunchStatus: 'BLOCKED'`, `stagingPilotStatus: 'READY FOR LIMITED PILOT'`), separación de 4 entornos, drill de respaldo/restauración SHA-256 en laboratorio (`checksumMatched: true`) y Copiloto 101.0 (`403` ante forzar lanzamiento o dinero real).
- Conservados los invariantes críticos al cierre del plan principal: `broadcastEnabled = false`, `resolutionSelectionEnabled = false`, máximo `1920x1080` (`1080p`), `realMoneyEnabled = false`, bloqueo superior `SUPER_ADMIN` y botón `LiveLuxury` hacia Inicio.
- Verificado con 1,771 pruebas totales (1,766 Node.js en 147 suites incluyendo 252 HTTP tests en `main.test.ts` + 5 Python IA), 8/8 checks de preparación y E2E en navegador desktop (`1440x900`) y móvil (`390x844`) sobre `#view-launch-center` (`0` errores de consola, `0` overflow horizontal).
- Estado final oficial: Comercial `BLOCKED` (`NOT READY FOR COMMERCIAL PRODUCTION`) | Staging/Sandbox `READY FOR LIMITED PILOT`. Cierre del plan principal Fases 0–120 (Regla 10).
"""
if "## D258:" not in dec:
    dec_path.write_text(dec.rstrip() + "\n" + d258.lstrip(), encoding="utf-8")

print("UPDATED_DOCS_FASE_120_OK")
