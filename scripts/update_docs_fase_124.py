from pathlib import Path

ps_path = Path("docs/PROJECT_STATE.md")
ps = ps_path.read_text(encoding="utf-8")
lines = ps.splitlines()

new_top = [
    "# Estado del proyecto",
    "",
    "Fase actual: **124 (FINALIZADA — AI PLATFORM ADVANCED INFRASTRUCTURE OPTIMIZATION, STREAMING SCALABILITY, LOW-LATENCY MEDIA DELIVERY & HIGH AVAILABILITY CENTER 105.0)**. Subtarea completada: **124 (Infrastructure & Streaming Scalability 105.0 - D262)**. Subtarea siguiente: **NINGUNA (Detenerse antes de la siguiente subtarea)**. Estado: **COMPLETADO EN STAGING / SANDBOX (Infraestructura Real Auditada sin Inventar Nodos SFU, Caché Pública Segura Cache-Aside con Bloqueo 403 sobre PPV/Privado, Reconexión Controlada sin Reanudar Detenciones Intencionales 409, Perfiles 360p–1080p, 8/8 Checks + E2E Desktop/Móvil Verificado, broadcastEnabled=false, Máx 1080p, realMoneyEnabled=false | Producción Comercial mantenida en BLOCKED / NOT READY FOR COMMERCIAL PRODUCTION — 1,783 tests pasando)**.",
    "",
    "Alcance: Plataforma global consolidada SSOT (Fases 0–124) culminando con `InfrastructureStreamingOptimizationEngine` 105.0 (Fase 124, D262) reutilizando `CreatorStreamingWorkspaceEngine` (Fase 110), `EnterpriseOperationsObservabilityEngine` (Fase 123) y `SecurityPerformanceQaCenterEngine` (Fase 118) sin instalar infraestructura innecesaria.",
    "",
    "Acciones realizadas en Fase 124 — Infrastructure Optimization & Streaming Scalability Center 105.0 (D262):",
    "- Implementación de `InfrastructureStreamingOptimizationEngine` en `apps/api/src/infra-streaming/infra-streaming-engine.ts` (`2/2` unit tests y `8/8` checks en `infra-streaming-engine.test.ts`), endpoints REST `/api/v1/infra-streaming/*` en `apps/api/src/main.ts` (`256/256` pruebas HTTP en `main.test.ts`) e interfaz `#view-infra-streaming` (`f124-*`) en `platform_showcase.html` + `index.html` (paridad binaria 100%).",
    "- **Infraestructura Real, Caché Segura y Reconexión Controlada:** diagnóstico real (`Node.js v24.14.1`, `postgres:16-alpine`, `redis:7-alpine`, `externalMediaServerInstalled: false`), caché pública segura con refresco cache-aside (corregido tras detección en navegador de expiración TTL de 60s) y bloqueo `403` sobre PPV/bóveda/finanzas, reconexión bloqueada si `broadcastEnabled=false` (`403`) o detención intencional del modelo (`409`), perfiles `360p..1080p` con rechazo `422` de `4K`, Copiloto 105.0 (`403` ante `4K`/emisión pública) y `broadcastEnabled=false` al cierre.",
    "- **Verificación Total:** **1,783 pruebas automatizadas aprobadas** (`1,778` Node.js en 147 suites + `5` Python IA, `0` fallos), E2E en navegador real (`1440×900` y `390×844` con `0` errores de consola y `0` desbordamiento horizontal) y 9 entregables generados en raíz y `docs/`.",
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
d262 = """
## D262: Fase 124 — AI Platform Advanced Infrastructure Optimization, Streaming Scalability & High Availability Center 105.0
- Implementado `InfrastructureStreamingOptimizationEngine` (`apps/api/src/infra-streaming/infra-streaming-engine.ts`) reutilizando `CreatorStreamingWorkspaceEngine`, `EnterpriseOperationsObservabilityEngine` y `SecurityPerformanceQaCenterEngine` sin duplicar motores ni inventar infraestructura o benchmarks.
- Incorporados perfil real de infraestructura (`Node.js v24.14.1`, `docker-compose.yml` postgres/redis, `externalMediaServerInstalled: false`), perfiles `360p..1080p` (`422` ante `4K`), caché pública segura con refresco cache-aside y bloqueo `403` sobre PPV/privado/finanzas, reconexión controlada (`409` si detuvo el modelo, `403` si bloqueado/deshabilitado), y Copiloto 105.0 (`403` ante `4K`/emisión pública).
- Verificado con 1,783 pruebas totales (1,778 Node.js en 147 suites incluyendo 256 HTTP tests en `main.test.ts` + 5 Python IA), 8/8 checks de estabilidad y E2E en navegador desktop (`1440x900`) y móvil (`390x844`) sobre `#view-infra-streaming` (`0` errores de consola, `0` overflow horizontal).
- Estado comercial: `NOT READY FOR COMMERCIAL PRODUCTION (BLOCKED)` | Staging/Sandbox `READY FOR LIMITED PILOT`. Detenido antes de Fase 125 según Regla 10.
"""
if "## D262:" not in dec:
    dec_path.write_text(dec.rstrip() + "\n" + d262.lstrip(), encoding="utf-8")

print("UPDATED_DOCS_FASE_124_OK")
