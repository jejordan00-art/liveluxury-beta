from pathlib import Path

ps_path = Path("docs/PROJECT_STATE.md")
ps = ps_path.read_text(encoding="utf-8")
lines = ps.splitlines()

new_top = [
    "# Estado del proyecto",
    "",
    "Fase actual: **123 (FINALIZADA — AI PLATFORM INTELLIGENT MONITORING, PREDICTIVE INCIDENT DETECTION, REAL-TIME OBSERVABILITY & ENTERPRISE OPERATIONS CENTER 104.0)**. Subtarea completada: **123 (Enterprise Operations & Real-Time Observability 104.0 - D261)**. Subtarea siguiente: **NINGUNA (Detenerse antes de la siguiente subtarea)**. Estado: **COMPLETADO EN STAGING / SANDBOX (Service Registry Honesto con DISABLED y UNKNOWN, Agrupación de Alertas sin Tormenta, Redacción Automática de Secretos/Claves OBS, Bloqueo 403 Logs Globales para VIEWER/MODEL/STUDIO/MODERATOR, 10/10 Escenarios, broadcastEnabled=false, Máx 1080p, realMoneyEnabled=false | Producción Comercial mantenida en BLOCKED / NOT READY FOR COMMERCIAL PRODUCTION — 1,780 tests pasando)**.",
    "",
    "Alcance: Plataforma global consolidada SSOT (Fases 0–123) culminando con `EnterpriseOperationsObservabilityEngine` 104.0 (Fase 123, D261) reutilizando `LiveOperationsRecoveryEngine` (Fase 94), `GlobalAdminCommandCenterEngine` (Fase 115), `EnterpriseSupportHelpdeskEngine` (Fase 117) y `SecurityPerformanceQaCenterEngine` (Fase 118) sin duplicar motores ni inventar métricas.",
    "",
    "Acciones realizadas en Fase 123 — Enterprise Operations & Real-Time Observability Center 104.0 (D261):",
    "- Implementación de `EnterpriseOperationsObservabilityEngine` en `apps/api/src/ops-observability/ops-observability-engine.ts` (`2/2` unit tests y `10/10` escenarios en `ops-observability-engine.test.ts`), endpoints REST `/api/v1/ops-observability/*` en `apps/api/src/main.ts` (`255/255` pruebas HTTP en `main.test.ts`) e interfaz `#view-ops-observability` (`f123-*`) en `platform_showcase.html` + `index.html` (paridad binaria 100%).",
    "- **Observabilidad Honesta, Privacidad y 6 Roles:** Service Registry distingue `DISABLED` (`streaming-broadcast`) y `UNKNOWN` (`external-psp-prod`) sin maquillar `HEALTHY`; agrupación de alertas por `fingerprint` (`autoFinancialAdjustmentExecuted: false`); redacción automática de `stream_key`/`password`/`token`/`cvv` en logs; bloqueo `403` de logs globales a `VIEWER`/`MODEL`/`STUDIO`/`MODERATOR` y aislamiento entre estudios (`403`); Copiloto 104.0 (`403` ante saldos/registros/transmisiones/`4K`); `broadcastEnabled=false` y máx `1920x1080`.",
    "- **Verificación Total:** **1,780 pruebas automatizadas aprobadas** (`1,775` Node.js en 147 suites + `5` Python IA, `0` fallos), E2E en navegador real (`1440×900` y `390×844` con `0` errores de consola y `0` desbordamiento horizontal) y 9 entregables generados en raíz y `docs/`.",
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
d261 = """
## D261: Fase 123 — AI Platform Intelligent Monitoring, Predictive Incident Detection & Real-Time Observability Center 104.0
- Implementado `EnterpriseOperationsObservabilityEngine` (`apps/api/src/ops-observability/ops-observability-engine.ts`) reutilizando `LiveOperationsRecoveryEngine` (Fase 94), `GlobalAdminCommandCenterEngine` (Fase 115), `EnterpriseSupportHelpdeskEngine` (Fase 117) y `SecurityPerformanceQaCenterEngine` (Fase 118) sin duplicar motores ni inventar métricas.
- Incorporados Service Registry honesto (`HEALTHY`/`DISABLED`/`UNKNOWN`), agrupación de alertas por `fingerprint` (`autoFinancialAdjustmentExecuted: false`), redacción automática de secretos/claves OBS en logs, visibilidad aislada por 6 roles (`403` logs globales fuera de `ADMIN`/`SUPER_ADMIN`), y Copiloto 104.0 (`403` ante saldos/registros/transmisión/`4K`).
- Verificado con 1,780 pruebas totales (1,775 Node.js en 147 suites incluyendo 255 HTTP tests en `main.test.ts` + 5 Python IA), 10/10 escenarios de incidentes sintéticos y E2E en navegador desktop (`1440x900`) y móvil (`390x844`) sobre `#view-ops-observability` (`0` errores de consola, `0` overflow horizontal).
- Estado comercial: `NOT READY FOR COMMERCIAL PRODUCTION (BLOCKED)` | Staging/Sandbox `READY FOR LIMITED PILOT`. Detenido antes de Fase 124 según Regla 10.
"""
if "## D261:" not in dec:
    dec_path.write_text(dec.rstrip() + "\n" + d261.lstrip(), encoding="utf-8")

print("UPDATED_DOCS_FASE_123_OK")
