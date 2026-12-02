from pathlib import Path

ROOT = Path(r"d:/proyectos/webcams")

ps = ROOT / "docs/PROJECT_STATE.md"
t = ps.read_text(encoding="utf-8")
t = (
    t.replace("Fase 108", "Fase 109")
    .replace("D246", "D247")
    .replace("1,735", "1,738")
    .replace("1,730", "1,733")
    .replace("89.0", "90.0")
)
ps.write_text(t, encoding="utf-8")

dec = ROOT / "docs/DECISIONS.md"
dt = dec.read_text(encoding="utf-8").rstrip()
if "## D247:" not in dt:
    dt += """

## D247: Fase 109 — AI Platform Advanced OBS Integration, Creator Broadcasting Studio & Video Quality Control Center 90.0
- Implementado `BroadcastStudioQualityControlEngine` (`apps/api/src/broadcast-studio-control/broadcast-studio-control-engine.ts`) reutilizando `ProductionHardeningSuperAdminEngine` y `CreatorStudioBroadcastSupportEngine` (`duplicatesStreamingOrObsEngine: false`).
- Soportados vista previa local (`publishesPublicly: false`, `createsRoom: false`, `generatesTokens: false`) con liberación de recursos al detener/desconectar, preferencias de dispositivos, claves OBS con hash SHA-256 e ingesta bloqueada mientras `broadcast_enabled=false`, validación estricta `<= 1920x1080` (`422` para 4K), supervisión técnica de estudio sin acceso a cámaras (`403`), controles de reproductor (teatro, fullscreen, mini-player, mute, volumen) y `Copilot 90.0` solo asesor.
- Verificado con 1,738 pruebas totales (1,733 Node.js en 147 suites incluyendo 241 pruebas HTTP en `main.test.ts` + 5 Python IA), 30/30 escenarios de demostración y E2E en navegador desktop (`1440x900`) y móvil (`390x844`) sobre `#view-broadcast-studio`.
- Estado de producción: `NOT READY FOR PRODUCTION (BLOCKED)` (`broadcast_enabled=false`, `broadcast_resolution_selection_enabled=false`, máx `1920x1080`, `realMoneyEnabled=false`).
"""
    dec.write_text(dt, encoding="utf-8")

print("DOCS_109_UPDATED_OK")
