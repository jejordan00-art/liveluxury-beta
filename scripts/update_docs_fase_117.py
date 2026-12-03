from pathlib import Path

ps_path = Path("docs/PROJECT_STATE.md")
ps = ps_path.read_text(encoding="utf-8")
lines = ps.splitlines()

new_top = [
    "# Estado del proyecto",
    "",
    "Fase actual: **117 (FINALIZADA — AI PLATFORM ENTERPRISE SUPPORT, INTELLIGENT HELPDESK, MULTI-ROLE CUSTOMER SERVICE & INCIDENT RESOLUTION CENTER 98.0)**. Subtarea completada: **117 (Enterprise Support & Helpdesk Center 98.0 - D255)**. Subtarea siguiente: **NINGUNA (Detenerse antes de la siguiente subtarea)**. Estado: **COMPLETADO (Fases 0 a 117 — Reutilización de CustomerSupportCenterEngine + EnterpriseSupportHelpdeskEngine, Tickets Persistentes/Idempotentes, Adjuntos SHA-256 sin Ejecutables 422, Copiloto 98.0 sin Modificar Saldos 403, Gobernanza de 6 Roles, broadcastEnabled=false, Máx 1080p, 20/20 Escenarios y E2E Desktop/Móvil Verificado | Producción Comercial mantenida en NOT READY FOR PRODUCTION / BLOCKED — 1,762 tests pasando)**.",
    "",
    "Alcance: Plataforma global consolidada SSOT (Fases 0–117) culminando con `EnterpriseSupportHelpdeskEngine` 98.0 (Fase 117, D255) reutilizando `CustomerSupportCenterEngine` (Fase 59), `CreatorStreamingWorkspaceEngine` (Fase 110) y `GlobalAdminCommandCenterEngine` (Fase 115) sin duplicar soporte, chat ni ledger.",
    "",
    "Acciones realizadas en Fase 117 — AI Platform Enterprise Support, Helpdesk & Incident Resolution 98.0 (D255):",
    "- Implementación de `EnterpriseSupportHelpdeskEngine` en `apps/api/src/support-helpdesk/enterprise-support-engine.ts` (`2/2` unit tests y `20/20` escenarios de laboratorio en `enterprise-support-engine.test.ts`), endpoints REST `/api/v1/support-center/*` en `apps/api/src/main.ts` (`249/249` pruebas HTTP en `main.test.ts`) e interfaz `#view-support-center` (`f117-*`) en `platform_showcase.html` + `index.html` (paridad binaria 100%).",
    "- **Tickets, Adjuntos, Copiloto y 6 Roles:** tickets con ID único e idempotencia, propiedad fijada al actor autenticado, prioridad `CRITICAL` restringida a staff, adjuntos seguros SHA-256 con rechazo `422` de ejecutables (`.exe`/`.sh`/`MZ`), aislamiento multi-tenant entre usuarios/estudios (`403`), moderador bloqueado en finanzas (`403`), Copiloto 98.0 rechazando con `403` retiros/tokens/transmisión, chat en vivo honesto sin agentes inventados, bloqueo superior `SUPER_ADMIN` (`403`) y `broadcastEnabled = false` al cierre (máx `1920x1080`).",
    "- **Verificación Total:** **1,762 pruebas automatizadas aprobadas** (`1,757` Node.js en 147 suites + `5` Python IA, `0` fallos), E2E en navegador real (`1440×900` y `390×844` con `0` errores de consola y `0` desbordamiento horizontal) y 7 entregables generados en raíz y `docs/`.",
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
d255 = """
## D255: Fase 117 — AI Platform Enterprise Support, Intelligent Helpdesk & Incident Resolution Center 98.0
- Implementado `EnterpriseSupportHelpdeskEngine` (`apps/api/src/support-helpdesk/enterprise-support-engine.ts`) reutilizando `CustomerSupportCenterEngine` (Fase 59), `CreatorStreamingWorkspaceEngine` (Fase 110) y `GlobalAdminCommandCenterEngine` (Fase 115) sin duplicar soporte, chat ni ledger.
- Soportados tickets con 8 estados, idempotencia, propiedad protegida, adjuntos seguros con rechazo `422` de ejecutables, notificaciones por evento, base de conocimientos buscable, chat en vivo honesto (`fabricatedAgents: false`), aislamiento multi-tenant de estudios y usuarios (`403`), moderador restringido fuera de finanzas (`403`), feature flags, control global de transmisión sujeto a `broadcast.security_lock` de `SUPER_ADMIN`, tope `1920x1080` y Copiloto 98.0 (`403` ante retiro/tokens/transmisión).
- Verificado con 1,762 pruebas totales (1,757 Node.js en 147 suites incluyendo 249 HTTP tests en `main.test.ts` + 5 Python IA), 20/20 escenarios de laboratorio y E2E en navegador desktop (`1440x900`) y móvil (`390x844`) sobre `#view-support-center` (`0` errores de consola, `0` overflow horizontal).
- Estado de producción: `NOT READY FOR PRODUCTION (BLOCKED)`. Detenido antes de Fase 118 según Regla 10.
"""
if "## D255:" not in dec:
    dec_path.write_text(dec.rstrip() + "\n" + d255.lstrip(), encoding="utf-8")

print("UPDATED_DOCS_FASE_117_OK")
