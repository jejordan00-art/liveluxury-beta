from pathlib import Path

ROOT = Path(r"d:/proyectos/webcams")

ps = ROOT / "docs/PROJECT_STATE.md"
t = ps.read_text(encoding="utf-8")
t = (
    t.replace("Fase 109", "Fase 110")
    .replace("D247", "D248")
    .replace("1,738", "1,741")
    .replace("1,733", "1,736")
    .replace("90.0", "91.0")
)
ps.write_text(t, encoding="utf-8")

dec = ROOT / "docs/DECISIONS.md"
dt = dec.read_text(encoding="utf-8").rstrip()
if "## D248:" not in dt:
    dt += """

## D248: Fase 110 — Creator Streaming Workspace & Interactive Overlay Center 91.0
- Implementado `CreatorStreamingWorkspaceEngine` (`apps/api/src/creator-streaming-workspace/creator-streaming-workspace-engine.ts`) reutilizando `ProductionHardeningSuperAdminEngine` y `BroadcastStudioQualityControlEngine` (`duplicatesWorkspaceOrOverlayEngine: false`).
- Implementada separación de módulos por rol en backend (`SUPER_ADMIN`, `ADMIN`, `MODEL`, `STUDIO`, `MODERATOR`, `VIEWER`, `AGENCY`) y nueva política granular de emisión (`broadcast.manage_global` para ADMIN con permiso explícito, `broadcast.security_lock` y `broadcast.manage_resolution` reservados a `SUPER_ADMIN`), además de editor de overlays sanitizado contra XSS (`422`) y aislado por creador (`403`).
- Verificado con 1,741 pruebas totales (1,736 Node.js en 147 suites incluyendo 242 HTTP tests en `main.test.ts` + 5 Python IA), 12/12 escenarios de demostración y E2E en navegador desktop (`1440x900`) y móvil (`390x844`) sobre `#view-creator-workspace`.
- Estado de producción: `NOT READY FOR PRODUCTION (BLOCKED)` (`broadcastEnabled=false`, `resolutionSelectionEnabled=false`, máx `1920x1080`, `realMoneyEnabled=false`). Siguiente subtarea pendiente: Fase 111.
"""
    dec.write_text(dt, encoding="utf-8")

print("DOCS_110_UPDATED_OK")
