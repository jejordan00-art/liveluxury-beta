from pathlib import Path
import json
import subprocess

ROOT = Path(r"d:/proyectos/webcams")
lab_raw = subprocess.check_output(
    [
        "node",
        "--experimental-strip-types",
        "-e",
        "import { CreatorStreamingWorkspaceEngine } from './apps/api/src/creator-streaming-workspace/creator-streaming-workspace-engine.ts'; console.log(JSON.stringify(CreatorStreamingWorkspaceEngine.getInstance().runDemonstrationLab()));",
    ],
    cwd=str(ROOT),
    text=True,
    encoding="utf-8",
)
lab = json.loads(lab_raw)

ds_md = """# FASE 110 — CENTRALIZED DESIGN SYSTEM 2026 (91.0)

## 1. Tokens Visuales (`#f110-design-system-2026`)
- **Fondo grafito profundo**: `#0b0d13` (`--ds-bg-graphite`)
- **Superficies con separación tonal**: `#131722` (`--ds-surface-elevated`), `#1a2030` (`--ds-surface-muted`)
- **Acento principal**: Azul-violeta `#7c3aed` (`--ds-accent-violet`) / `#6366f1` (`--ds-accent-indigo`)
- **Tonos cálidos discretos**: `#f59e0b` (`--ds-warm-neutral`)
- **Bordes suaves**: `rgba(148, 163, 184, 0.16)` (`--ds-border-subtle`)
- **Accesibilidad y Movimiento Reducido**: `@media (prefers-reduced-motion: reduce)` activo y foco visible por teclado.
"""

ref_md = """# FASE 110 — FUNCTIONAL REFERENCE ANALYSIS (LEGITIMATE BENCHMARK)

| REFERENCIA | FUNCIONALIDAD OBSERVADA | VENTAJA | LIMITACIÓN | ADAPTACIÓN ORIGINAL | COMPONENTE DEL PROYECTO |
|---|---|---|---|---|---|
| OBS Studio | Organización Escenas + Fuentes + Vista previa | Flujo rápido de cambio de escena | Curva técnica alta para nuevos creadores | Estudio 3 columnas con 8 plantillas y bloqueo de capas | `#view-creator-workspace` + `CreatorStreamingWorkspaceEngine` |
| StreamElements | Overlays por Browser Source URL | Integración ligera en OBS | Dependencia de URLs externas si no se protegen | URL con firma HMAC revocable y tope 1080p | `generateBrowserSource` / `revokeBrowserSource` |
| Twitch / YouTube Studio | Separación clara creador vs moderador vs admin | Menos errores operativos | Mezcla ocasional de vistas | Módulos y rutas separados por rol en backend (`ROLE_MODULES_MAP`) | `getRoleModules` + `setGlobalBroadcastToggle` |
"""

scene_md = """# FASE 110 — VISUAL SCENE & LAYER EDITOR (91.0)

- **Escenas Persistentes**: `createScene`, `renameScene`, `duplicateScene`, `deleteScene`, `listScenes`.
- **Capas**: `upsertOverlay` con `layerId`, `zIndex`, `locked` (`409 LAYER_LOCKED`), `visible`, `opacity`, `xPct/yPct`, `widthPct/heightPct`, `animation`, sanitización XSS (`422 XSS_PAYLOAD_REJECTED`) y aislamiento por creador (`403`).
- **Plantillas (8)**: `tpl-minimal`, `tpl-nocturno`, `tpl-violeta`, `tpl-calido`, `tpl-editorial`, `tpl-neon-discreto`, `tpl-estudio-pro`, `tpl-blank`.
- **Versiones / Snapshots**: `saveSnapshot` y `restoreSnapshot` (hasta 10 versiones por modelo).
"""

csv_lines = ["scenario_id,role,title,passed"]
for sc in lab["scenarios"]:
    title = sc["title"].replace('"', "'")
    csv_lines.append(f'{sc["id"]},{sc["role"]},"{title}",{str(sc["passed"]).lower()}')
role_csv = "\n".join(csv_lines) + "\n"

blockers = """# FASE 110 — BLOCKERS
- `NOT READY FOR PRODUCTION (BLOCKED)`
- `broadcastEnabled = false`, `resolutionSelectionEnabled = false`, máx `1920x1080`, `realMoneyEnabled = false`.
- Pendiente Fases 111–120 (suscripciones, bóveda PPV, panel global de feature flags, QA final).
"""

report = f"""# FASE 110 — FINAL REPORT (WORKSPACE, SCENE MANAGER & DESIGN SYSTEM 91.0)
- **Fase**: 110 (`D248`) | **Versión**: `91.0`
- **Laboratorio**: `{lab['passedCount']}/{lab['totalScenarios']}` (`all16ScenariosPassed: {str(lab['all16ScenariosPassed']).lower()}`)
- **Política**: `broadcast.manage_global` (ADMIN con permiso explícito), `broadcast.security_lock` (exclusivo `SUPER_ADMIN`), `broadcastEnabled={str(lab['broadcastEnabled']).lower()}`, `maxResolution={lab['maxResolution']}`, `duplicatesWorkspaceOrOverlayEngine=false`.
- **UI**: `#view-creator-workspace` con layout de 3 columnas y Design System 2026 (`#0b0d13`, `#7c3aed`) en `platform_showcase.html` e `index.html`.
"""

files = {
    "FASE_110_DESIGN_SYSTEM.md": ds_md,
    "FASE_110_UI_REFERENCE_ANALYSIS.md": ref_md,
    "FASE_110_SCENE_EDITOR.md": scene_md,
    "FASE_110_ROLE_TEST_RESULTS.csv": role_csv,
    "FASE_110_BLOCKERS.md": blockers,
    "FASE_110_FINAL_REPORT.md": report,
}
for name, txt in files.items():
    (ROOT / name).write_text(txt, encoding="utf-8")
    (ROOT / "docs" / name).write_text(txt, encoding="utf-8")
print(f"GENERATED_FASE_110_DELIVERABLES_OK (lab={lab['passedCount']}/{lab['totalScenarios']})")
