from pathlib import Path
import json
import subprocess

ROOT = Path(r"d:/proyectos/webcams")

lab_raw = subprocess.check_output(
    [
        "node",
        "--experimental-strip-types",
        "-e",
        "import { BroadcastStudioQualityControlEngine } from './apps/api/src/broadcast-studio-control/broadcast-studio-control-engine.ts'; console.log(JSON.stringify(BroadcastStudioQualityControlEngine.getInstance().runDemonstrationLab()));",
    ],
    cwd=str(ROOT),
    text=True,
    encoding="utf-8",
)
lab = json.loads(lab_raw)

arch_md = """# FASE 109 — BROADCAST STUDIO ARCHITECTURE (90.0)

## 1. Integración Canónica (`duplicatesStreamingOrObsEngine: false`)
- **Motor Principal**: `BroadcastStudioQualityControlEngine` (`apps/api/src/broadcast-studio-control/broadcast-studio-control-engine.ts`).
- **Reutilización Directa**:
  - `ProductionHardeningSuperAdminEngine` (Fase 101): `broadcast_enabled=false`, `broadcast_resolution_selection_enabled=false`, máx `1920x1080`, `SUPER_ADMIN` exclusivo.
  - `CreatorStudioBroadcastSupportEngine` (Fase 95): diagnóstico HTTP de conexión, contrato `Live/Luy -> HOME`, perfiles permitidos.
  - `ObsControlAndOverlaysEngine` & `LiveRoomExperienceControlsEngine`: overlays y reproductor flotante/teatro/fullscreen.
"""

cam_obs_md = """# FASE 109 — CAMERA, MICROPHONE & OBS INTEGRATION (90.0)

## 1. Vista Previa Local (Sin Emisión Pública)
- `startLocalPreview` / `updateLocalPreview`: usa dispositivos sintéticos o `navigator.mediaDevices.getUserMedia` en navegador, con `publishesPublicly: false`, `createsRoom: false`, `generatesTokens: false`.
- Al detener o desconectarse un dispositivo (`409 DEVICE_DISCONNECTED`), los tracks y sesiones se liberan inmediatamente.
- Permisos denegados (`DENIED`) retornan `422 DEVICE_PERMISSION_DENIED` sin iniciar captura.

## 2. OBS Studio & Claves Protegidas
- `issueOrRotateObsKey` / `getObsKeyMetadata`: almacena hash SHA-256 y previsualización enmascarada (`live_****_xxxx`), con `ingestAllowed: false` mientras `broadcast_enabled=false`.
- Acceso denegado (`403`) a `VIEWER`, `MODERATOR`, `STUDIO`, `ADMIN` ordinario y modelos ajenos.
"""

sec_md = """# FASE 109 — STREAMING SECURITY & SUPER ADMIN GOVERNANCE (90.0)

- `broadcast_enabled = false` y `broadcast_resolution_selection_enabled = false` permanecen deshabilitados al finalizar.
- Resolución máxima de emisión: `1920x1080` (`422 RESOLUTION_EXCEEDS_1080P` para `1440p`/`2K`/`4K`/`8K`).
- Solo `SUPER_ADMIN` puede ejecutar `executeSuperAdminBroadcastGovernance`; cualquier otro rol recibe `403 SUPER_ADMIN_ONLY_ACTION`.
- `Copilot 90.0` es exclusivamente asesor (`advisoryOnly: true`, `executed: false`) y bloquea (`403 COPILOT_90_FORBIDDEN`) activar cámaras, iniciar emisiones, habilitar 4K o extraer claves OBS.
"""

matrix_csv = """action,MODEL,STUDIO,VIEWER,MODERATOR,ADMIN,SUPER_ADMIN
local_camera_mic_preview,OWN_ONLY,DENY_403,DENY_403,DENY_403,DENY_403,DENY_403
obs_key_metadata_rotate,OWN_ONLY,DENY_403,DENY_403,DENY_403,DENY_403,AUTHORIZED_AUDIT
studio_technical_oversight,OWN_PREFS,LINKED_MODELS_NO_CAM,DENY_403,DENY_403,YES,YES
player_theater_fullscreen_mini,YES,SCOPED,YES,SCOPED,SCOPED,SCOPED
enable_broadcast_or_res,DENY_403,DENY_403,DENY_403,DENY_403,DENY_403,EXCLUSIVE_SUPER_ADMIN
resolution_above_1080p,DENY_422,DENY_422,DENY_422,DENY_422,DENY_422,DENY_422
"""

csv_lines = ["scenario_id,role,title,passed,detail"]
for sc in lab["scenarios"]:
    title = sc["title"].replace('"', "'")
    detail = sc["detail"].replace('"', "'")
    csv_lines.append(f'{sc["id"]},{sc["role"]},"{title}",{str(sc["passed"]).lower()},"{detail}"')
av_csv = "\n".join(csv_lines) + "\n"

blockers_md = """# FASE 109 — BLOCKERS & HARDWARE / INFRASTRUCTURE GATES

- **Estado de Producción**: `NOT READY FOR PRODUCTION (BLOCKED)`.
- **Pendientes / Bloqueadores Reales**:
  1. `broadcast_enabled = false` y `broadcast_resolution_selection_enabled = false` (deshabilitados intencionalmente hasta activación `SUPER_ADMIN`).
  2. Hardware físico (cámara USB / micrófono físico / OBS Studio local) no presente en servidor headless; las pruebas automatizadas usaron dispositivos sintéticos (`VALIDADO CON DISPOSITIVOS SINTÉTICOS`).
  3. Servidor de ingesta RTMPS/WebRTC SFU productivo y `ffmpeg` no instalados en el host local.
"""

report_md = f"""# FASE 109 — FINAL REPORT (BROADCAST STUDIO & OBS CONTROL 90.0)

- **Fase**: 109 (`D247`) | **Versión**: `90.0`
- **Laboratorio 30/30**: `{lab["passedCount"]}/{lab["totalScenarios"]}` (`all30ScenariosPassed: {str(lab["all30ScenariosPassed"]).lower()}`)
- **Condiciones Heredadas**: `broadcastEnabled={str(lab["broadcastEnabled"]).lower()}`, `broadcastResolutionSelectionEnabled={str(lab["broadcastResolutionSelectionEnabled"]).lower()}`, `maxResolution={lab["maxResolution"]}`, `realMoneyEnabled={str(lab["realMoneyEnabled"]).lower()}`, `duplicatesStreamingOrObsEngine={str(lab["duplicatesStreamingOrObsEngine"]).lower()}`.
- **Endpoints Montados**: `/api/v1/broadcast-studio/*` (`overview`, `preview/start`, `preview/update`, `preferences`, `obs/guide`, `obs/key`, `obs/key/rotate`, `quality/validate`, `studio-oversight`, `player/state`, `diagnostic`, `copilot`, `demonstration`).
- **UI**: `#view-broadcast-studio` en `platform_showcase.html` e `index.html` con paridad binaria.
"""

files = {
    "FASE_109_BROADCAST_STUDIO_ARCHITECTURE.md": arch_md,
    "FASE_109_CAMERA_MICROPHONE_OBS.md": cam_obs_md,
    "FASE_109_STREAMING_SECURITY.md": sec_md,
    "FASE_109_ROLE_PERMISSION_MATRIX.csv": matrix_csv,
    "FASE_109_AV_TEST_RESULTS.csv": av_csv,
    "FASE_109_BLOCKERS.md": blockers_md,
    "FASE_109_FINAL_REPORT.md": report_md,
}

for name, content in files.items():
    (ROOT / name).write_text(content, encoding="utf-8")
    (ROOT / "docs" / name).write_text(content, encoding="utf-8")

print(f"GENERATED_7_DELIVERABLES_109_OK (lab={lab['passedCount']}/{lab['totalScenarios']})")
