from pathlib import Path

ps_path = Path("docs/PROJECT_STATE.md")
ps = ps_path.read_text(encoding="utf-8")
lines = ps.splitlines()

new_top = [
    "# Estado del proyecto",
    "",
    "Fase actual: **119 (FINALIZADA — AI PLATFORM FULL SYSTEM INTEGRATION, SIX-ROLE ACCEPTANCE TESTING, END-TO-END VALIDATION & COMPLETE FUNCTIONAL RECOVERY CENTER 100.0)**. Subtarea completada: **119 (Full System Integration & Six-Role Acceptance 100.0 - D257)**. Subtarea siguiente: **NINGUNA (Detenerse antes de la siguiente subtarea)**. Estado: **COMPLETADO (Fases 0 a 119 — 12 Flujos Inter-Módulo y 6 Roles Verificados, 2 Enlaces Rotos `help-center` Corregidos -> `support-center`, Paridad Binaria HTML/JS 100%, broadcastEnabled=false, Máx 1080p, 12/12 Flujos + E2E Desktop/Móvil Verificado | Producción Comercial mantenida en NOT READY FOR PRODUCTION / BLOCKED; Listo para Cierre Fase 120 — 1,768 tests pasando)**.",
    "",
    "Alcance: Plataforma global consolidada SSOT (Fases 0–119) culminando con `FullSystemIntegrationAcceptanceEngine` 100.0 (Fase 119, D257) conectando Fases 110–118 sin duplicar motores ni inventar resultados.",
    "",
    "Acciones realizadas en Fase 119 — Full System Integration & Six-Role Acceptance 100.0 (D257):",
    "- Implementación de `FullSystemIntegrationAcceptanceEngine` en `apps/api/src/full-integration/full-integration-acceptance-engine.ts` (`2/2` unit tests y `12/12` flujos inter-módulo en `full-integration-acceptance-engine.test.ts`), endpoints REST `/api/v1/full-integration/*` en `apps/api/src/main.ts` (`251/251` pruebas HTTP en `main.test.ts`) e interfaz `#view-full-integration` (`f119-*`) en `platform_showcase.html` + `index.html` (paridad binaria 100%).",
    "- **Auditoría de Botones/Rutas, 6 Roles y Flujos Integrados:** verificación de `123` vistas y `122` destinos `switchView(...)` corrigiendo 2 enlaces rotos `switchView('help-center')` en footer hacia `switchView('support-center')` (`missing_views: []`), registro honesto de `DEF-119-001..003`, validación positiva/negativa de los 6 roles, `unlocksPaidContent=false`, aislamiento multi-tenant (`403`), bloqueo superior `SUPER_ADMIN` (`403`), Copiloto 100.0 (`403` ante dinero real/`4K`), `broadcastEnabled=false` y máx `1920x1080`.",
    "- **Verificación Total:** **1,768 pruebas automatizadas aprobadas** (`1,763` Node.js en 147 suites + `5` Python IA, `0` fallos), E2E en navegador real (`1440×900` y `390×844` con `0` errores de consola y `0` desbordamiento horizontal) y 9 entregables generados en raíz y `docs/`.",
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
d257 = """
## D257: Fase 119 — AI Platform Full System Integration, Six-Role Acceptance Testing & End-to-End Validation Center 100.0
- Implementado `FullSystemIntegrationAcceptanceEngine` (`apps/api/src/full-integration/full-integration-acceptance-engine.ts`) integrando los 9 motores troncales (Fases 110–118), 12 flujos inter-módulo, aceptación de los 6 roles y Copiloto 100.0 (`403` ante dinero real/4K/evasión).
- Auditadas `123` vistas y `122` rutas `switchView(...)` en `platform_showcase.html`, corrigiendo 2 enlaces rotos del footer (`help-center` → `support-center`, `missing_views: []`) con paridad binaria 100% en `index.html`.
- Verificado con 1,768 pruebas totales (1,763 Node.js en 147 suites incluyendo 251 HTTP tests en `main.test.ts` + 5 Python IA), 12/12 flujos integrados y E2E en navegador desktop (`1440x900`) y móvil (`390x844`) sobre `#view-full-integration` (`0` errores de consola, `0` overflow horizontal).
- Estado de producción: `NOT READY FOR PRODUCTION (BLOCKED)` (`READY_FOR_FASE_120_FINAL_CLOSURE`). Detenido antes de Fase 120 según Regla 10.
"""
if "## D257:" not in dec:
    dec_path.write_text(dec.rstrip() + "\n" + d257.lstrip(), encoding="utf-8")

print("UPDATED_DOCS_FASE_119_OK")
