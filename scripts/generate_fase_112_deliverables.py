from pathlib import Path
import json
import subprocess

ROOT = Path(r"d:/proyectos/webcams")
lab_raw = subprocess.check_output(
    [
        "node",
        "--experimental-strip-types",
        "-e",
        "import { PremiumMediaVaultEngine } from './apps/api/src/media-vault-ppv/media-vault-engine.ts'; console.log(JSON.stringify(PremiumMediaVaultEngine.getInstance().runDemonstrationLab()));",
    ],
    cwd=str(ROOT),
    text=True,
    encoding="utf-8",
)
lab = json.loads(lab_raw)

arch_md = """# FASE 112 — MEDIA VAULT & PPV ARCHITECTURE (93.0)

## 1. Matriz de Ingeniería Inversa Funcional (Legítima)
| REFERENCIA | PATRÓN FUNCIONAL | VENTAJA | LIMITACIÓN | ADAPTACIÓN ORIGINAL | MÓDULO |
|---|---|---|---|---|---|
| OnlyFans / Fanvue | Álbumes PPV + Suscriptores | Monetización directa | Separación de transmisión | Bóveda unificada con `CreatorSocialSubscriptionEngine` | `PremiumMediaVaultEngine` + `#view-media-vault` |
| Vimeo / YouTube Studio | Estados `PROCESSING -> READY -> PUBLISHED` | No publica video incompleto | Complejidad de pipeline | Pipeline explícito con validación MIME y EXIF strip | `uploadMediaAsset` / `completeVideoProcessing` |
"""

ppv_md = """# FASE 112 — PPV PURCHASE & ENTITLEMENTS (93.0)

- Flujo: `ESPECTADOR 18+ -> ALBUM PPV -> PRECIO VERIFICADO -> CONFIRMACIÓN -> SANDBOX TOKENS -> IDEMPOTENCIA -> DERECHO DE ACCESO`.
- `refundPpvPurchase` revoca el desbloqueo inmediatamente (`signedDeliveryUrl: null`).
- `getPurchasedLibrary` bloquea lectura de compras ajenas (`403 FORBIDDEN_PURCHASE_LIBRARY`).
"""

sec_md = """# FASE 112 — PRIVATE MEDIA SECURITY (93.0)

- Archivos ejecutables disfrazados (`.exe`, `.bat`, `.sh`, `.js`, `.ps1`) rechazados con `422 INVALID_MEDIA_FORMAT`.
- Metadatos EXIF/GPS eliminados (`exifStripped: true`).
- `privateStorageKey` jamás se expone al navegador y `signedDeliveryUrl` solo se emite tras verificar derecho en backend.
"""

matrix_csv = """action,MODEL,STUDIO,VIEWER,MODERATOR,ADMIN,SUPER_ADMIN
upload_media,OWN_KYC_18_PLUS,DENY_403,DENY_403,DENY_403,YES,YES
create_album,OWN_ASSETS,DELEGATED_DRAFT_ONLY,DENY_403,DENY_403,YES,YES
purchase_ppv,NO,NO,AGE_18_PLUS_SANDBOX,NO,NO,NO
view_purchased_library,NO,NO,OWN_ONLY,NO,YES,YES
restrict_media,NO,NO,NO,YES,YES,YES
refund_ppv,DENY_403,DENY_403,DENY_403,DENY_403,YES,YES
toggle_vault_flags,DENY_403,DENY_403,DENY_403,DENY_403,YES,YES
"""

csv_lines = ["scenario_id,role,title,passed"]
for sc in lab["scenarios"]:
    title = sc["title"].replace('"', "'")
    csv_lines.append(f'{sc["id"]},{sc["role"]},"{title}",{str(sc["passed"]).lower()}')
test_csv = "\n".join(csv_lines) + "\n"

blockers_md = """# FASE 112 — BLOCKERS
- `NOT READY FOR PRODUCTION (BLOCKED)`
- `realMoneyEnabled = false` (compras PPV en modo sandbox).
- `broadcastEnabled = false`, `resolutionSelectionEnabled = false`, máx `1920x1080`.
- Transcodificación externa (`ffmpeg`) no instalada en host local; pipeline de procesamiento simulado.
"""

report_md = f"""# FASE 112 — FINAL REPORT (PREMIUM MEDIA VAULT & PPV 93.0)
- **Fase**: 112 (`D250`) | **Versión**: `93.0`
- **Laboratorio**: `{lab['passedCount']}/{lab['totalScenarios']}` (`all12ScenariosPassed: {str(lab['all12ScenariosPassed']).lower()}`)
- **Condiciones Heredadas**: `broadcastEnabled={str(lab['broadcastEnabled']).lower()}`, `resolutionSelectionEnabled={str(lab['resolutionSelectionEnabled']).lower()}`, `maxResolution={lab['maxResolution']}`, `realMoneyEnabled={str(lab['realMoneyEnabled']).lower()}`.
- **UI**: `#view-media-vault` en `platform_showcase.html` e `index.html` con Design System 2026 y paridad binaria.
"""

files = {
    "FASE_112_MEDIA_VAULT_ARCHITECTURE.md": arch_md,
    "FASE_112_PPV_PURCHASE_AND_ENTITLEMENTS.md": ppv_md,
    "FASE_112_PRIVATE_MEDIA_SECURITY.md": sec_md,
    "FASE_112_ROLE_PERMISSION_MATRIX.csv": matrix_csv,
    "FASE_112_TEST_RESULTS.csv": test_csv,
    "FASE_112_BLOCKERS.md": blockers_md,
    "FASE_112_FINAL_REPORT.md": report_md,
}
for name, txt in files.items():
    (ROOT / name).write_text(txt, encoding="utf-8")
    (ROOT / "docs" / name).write_text(txt, encoding="utf-8")
print(f"GENERATED_FASE_112_DELIVERABLES_OK (lab={lab['passedCount']}/{lab['totalScenarios']})")
