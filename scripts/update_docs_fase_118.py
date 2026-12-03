from pathlib import Path

ps_path = Path("docs/PROJECT_STATE.md")
ps = ps_path.read_text(encoding="utf-8")
lines = ps.splitlines()

new_top = [
    "# Estado del proyecto",
    "",
    "Fase actual: **118 (FINALIZADA — AI PLATFORM COMPLETE SECURITY, PERFORMANCE, VULNERABILITY ASSESSMENT & AUTOMATED QUALITY ASSURANCE CENTER 99.0)**. Subtarea completada: **118 (Security, Performance & Automated QA Center 99.0 - D256)**. Subtarea siguiente: **NINGUNA (Detenerse antes de la siguiente subtarea)**. Estado: **COMPLETADO (Fases 0 a 118 — Auditoría Incremental Real, Corrección UI Móvil #f117-kb-search Reprobada, Registro Real de Hallazgos VULN-118-001..004, Gobernanza de 6 Roles, broadcastEnabled=false, Máx 1080p, 12/12 Checks Integrados + E2E Desktop/Móvil Verificado | Producción Comercial mantenida en NOT READY FOR PRODUCTION / BLOCKED — 1,765 tests pasando)**.",
    "",
    "Alcance: Plataforma global consolidada SSOT (Fases 0–118) culminando con `SecurityPerformanceQaCenterEngine` 99.0 (Fase 118, D256) sobre Fases 110–117 sin duplicar motores ni inventar vulnerabilidades o métricas.",
    "",
    "Acciones realizadas en Fase 118 — Complete Security, Performance & Automated QA Center 99.0 (D256):",
    "- Implementación de `SecurityPerformanceQaCenterEngine` en `apps/api/src/security-qa-center/security-qa-center-engine.ts` (`2/2` unit tests y `12/12` checks integrados en `security-qa-center-engine.test.ts`), endpoints REST `/api/v1/security-qa/*` en `apps/api/src/main.ts` (`250/250` pruebas HTTP en `main.test.ts`) e interfaz `#view-security-qa` (`f118-*`) en `platform_showcase.html` + `index.html` (paridad binaria 100%).",
    "- **Auditoría Real, Correcciones y Rendimiento Medido:** escaneo de secretos en frontend (0 reales, solo 1 fixture sintético `AKIAIOSFODNN7EXAMPLE`), registro honesto de `VULN-118-001` (`ENOLOCK` sin `package-lock.json`), corrección y reprueba exitosa de `VULN-118-002` (`#f117-kb-search` en móvil `390x844` con `flex-wrap`), `VULN-118-003` (`tsc` ausente, mitigado con `node --experimental-strip-types`), `VULN-118-004` (regresiones Fases 111–117), métricas reales medidas, Copiloto 99.0 (`403` ante manipulación crítica) y preservación de `broadcastEnabled=false`, máx `1920x1080` y `realMoneyEnabled=false`.",
    "- **Verificación Total:** **1,765 pruebas automatizadas aprobadas** (`1,760` Node.js en 147 suites + `5` Python IA, `0` fallos), E2E en navegador real (`1440×900` y `390×844` con `0` errores de consola y `0` desbordamiento horizontal) y 9 entregables generados en raíz y `docs/`.",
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
d256 = """
## D256: Fase 118 — AI Platform Complete Security, Performance, Vulnerability Assessment & Automated QA Center 99.0
- Implementado `SecurityPerformanceQaCenterEngine` (`apps/api/src/security-qa-center/security-qa-center-engine.ts`) integrando verificaciones reales sobre Fases 110–117, registro real de vulnerabilidades (`VULN-118-001`..`004`), métricas medidas de rendimiento y Copiloto 99.0 (`403` ante manipulación de auditoría/saldos/transmisión).
- Corregido y reprobado en navegador móvil `390x844` el ajuste responsive de `#f117-kb-search` (`VULN-118-002`) y ajustada la verificación integrada de regresiones Fases 111–117 (`VULN-118-004`).
- Verificado con 1,765 pruebas totales (1,760 Node.js en 147 suites incluyendo 250 HTTP tests en `main.test.ts` + 5 Python IA), 12/12 checks integrados y E2E en navegador desktop (`1440x900`) y móvil (`390x844`) sobre `#view-security-qa` y `#view-support-center` (`0` errores de consola, `0` overflow horizontal).
- Estado de producción: `NOT READY FOR PRODUCTION (BLOCKED)`. Detenido antes de Fase 119 según Regla 10.
"""
if "## D256:" not in dec:
    dec_path.write_text(dec.rstrip() + "\n" + d256.lstrip(), encoding="utf-8")

print("UPDATED_DOCS_FASE_118_OK")
