from pathlib import Path

ps_path = Path("docs/PROJECT_STATE.md")
ps = ps_path.read_text(encoding="utf-8")

old_header = "Fase actual: **106 (FINALIZADA"
lines = ps.splitlines()
new_top = [
    "# Estado del proyecto",
    "",
    "Fase actual: **116 (FINALIZADA — AI PLATFORM ADVANCED CREATOR DISCOVERY, INTELLIGENT RECOMMENDATION ENGINE, SEARCH OPTIMIZATION & AUDIENCE GROWTH CENTER 97.0)**. Subtarea completada: **116 (Creator Discovery, Recommendation & Growth Center 97.0 - D254)**. Subtarea siguiente: **NINGUNA (Detenerse antes de la siguiente subtarea)**. Estado: **COMPLETADO (Fases 0 a 116 — Reutilización de CreatorDiscoveryEngine + CreatorDiscoveryCenter116Engine, Búsqueda/Autocompletado/Categorías/Etiquetas/Filtros/Favoritos/Seguidos sin desbloquear PPV, Recomendaciones Explicables con Opt-Out, Gobernanza de 6 Roles, broadcastEnabled=false, Máx 1080p, 18/18 Escenarios y E2E Desktop/Móvil Verificado | Producción Comercial mantenida en NOT READY FOR PRODUCTION / BLOCKED — 1,759 tests pasando)**.",
    "",
    "Alcance: Plataforma global consolidada SSOT (Fases 0–116) culminando con `CreatorDiscoveryCenter116Engine` 97.0 (Fase 116, D254) reutilizando `CreatorDiscoveryEngine` (Fase 54), `CreatorStreamingWorkspaceEngine` (Fase 110) y `GlobalAdminCommandCenterEngine` (Fase 115) sin duplicar buscador, ledger ni motor administrativo.",
    "",
    "Acciones realizadas en Fase 116 — AI Platform Advanced Creator Discovery, Recommendation & Growth Center 97.0 (D254):",
    "- Implementación de `CreatorDiscoveryCenter116Engine` en `apps/api/src/discovery/creator-discovery-center-116.ts` (`2/2` unit tests y `18/18` escenarios de laboratorio en `creator-discovery-center-116.test.ts`), endpoints REST `/api/v1/discovery-center/*` en `apps/api/src/main.ts` (`248/248` pruebas HTTP en `main.test.ts`) e interfaz `#view-discovery-center` (`f116-*`) en `platform_showcase.html` + `index.html` (paridad binaria 100%).",
    "- **Búsqueda, Recomendaciones, Privacidad y 6 Roles:** búsqueda por nombre/alias/etiquetas/categorías/idiomas/disponibilidad, exclusión de cuentas suspendidas/restringidas, favoritos y seguidos privados sin desbloquear PPV, recomendaciones deterministas explicables con opt-out y limpieza de historial, aislamiento multi-tenant de estudios (`403`), cola de moderación, feature flags administrativos, bloqueo superior `SUPER_ADMIN` (`403`), rechazo `422` de resolución `4K` (`máx 1920x1080`), Copiloto 97.0 (`403` ante audiencia falsa) y `broadcastEnabled = false` al cierre.",
    "- **Verificación Total:** **1,759 pruebas automatizadas aprobadas** (`1,754` Node.js en 147 suites + `5` Python IA, `0` fallos), E2E en navegador real (`1440×900` y `390×844` con `0` errores de consola y `0` desbordamiento horizontal) y 7 entregables generados en raíz y `docs/`.",
    "",
]
# Keep existing history starting from line 3 onwards (skipping '# Estado del proyecto' and old top summary)
body_start = 2
for i, l in enumerate(lines):
    if l.startswith("Acciones realizadas en Fase"):
        body_start = i
        break

ps_path.write_text("\n".join(new_top + lines[body_start:]) + "\n", encoding="utf-8")

dec_path = Path("docs/DECISIONS.md")
dec = dec_path.read_text(encoding="utf-8")
d254 = """
## D254: Fase 116 — AI Platform Advanced Creator Discovery, Intelligent Recommendation Engine & Audience Growth Center 97.0
- Implementado `CreatorDiscoveryCenter116Engine` (`apps/api/src/discovery/creator-discovery-center-116.ts`) reutilizando `CreatorDiscoveryEngine` (Fase 54), `CreatorStreamingWorkspaceEngine` (Fase 110) y `GlobalAdminCommandCenterEngine` (Fase 115) sin duplicar buscador, ledger ni motor administrativo.
- Soportados búsqueda multifiltro, autocompletado seguro, categorías CRUD (`ADMIN`/`SUPER_ADMIN`), etiquetas validadas por propietario (`403` edición cruzada), favoritos y seguidos (`unlocksPaidContent: false`), recomendaciones deterministas explicables con consentimiento/opt-out, bloqueo PPV (`403`), aislamiento multi-tenant de estudios (`403`), cola de moderación, feature flags, control global de transmisión sujeto a `broadcast.security_lock` de `SUPER_ADMIN`, tope `1920x1080` (`422` ante `4K`) y Copiloto 97.0 (`403` ante audiencia artificial).
- Verificado con 1,759 pruebas totales (1,754 Node.js en 147 suites incluyendo 248 HTTP tests en `main.test.ts` + 5 Python IA), 18/18 escenarios de laboratorio y E2E en navegador desktop (`1440x900`) y móvil (`390x844`) sobre `#view-discovery-center` (`0` errores de consola, `0` overflow horizontal).
- Estado de producción: `NOT READY FOR PRODUCTION (BLOCKED)`. Detenido antes de Fase 117 según Regla 10.
"""
if "## D254:" not in dec:
    dec_path.write_text(dec.rstrip() + "\n" + d254.lstrip(), encoding="utf-8")

print("UPDATED_DOCS_FASE_116_OK")
