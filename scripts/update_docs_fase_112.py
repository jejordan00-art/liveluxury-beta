from pathlib import Path

ROOT = Path(r"d:/proyectos/webcams")

ps = ROOT / "docs/PROJECT_STATE.md"
t = ps.read_text(encoding="utf-8")
t = (
    t.replace("Fase 111", "Fase 112")
    .replace("D249", "D250")
    .replace("1,744", "1,747")
    .replace("1,739", "1,742")
    .replace("92.0", "93.0")
)
ps.write_text(t, encoding="utf-8")

dec = ROOT / "docs/DECISIONS.md"
dt = dec.read_text(encoding="utf-8").rstrip()
if "## D250:" not in dt:
    dt += """

## D250: Fase 112 — AI Platform Premium Media Vault, Pay-Per-View & Secure Content Delivery Center 93.0
- Implementado `PremiumMediaVaultEngine` (`apps/api/src/media-vault-ppv/media-vault-engine.ts`) reutilizando `CreatorStreamingWorkspaceEngine`, `CreatorSocialSubscriptionEngine` y `TrustSafetyModerationCenterEngine` (`duplicatesSubscriptionOrLedger: false`).
- Soportados subida segura de fotografías y videos con eliminación EXIF/GPS, rechazo de ejecutables disfrazados (`422`), ciclo `PROCESSING -> PUBLISHED`, gestión de álbumes, compras PPV sandbox idempotentes (`realMoneyEnabled: false`), revocación por reembolso, biblioteca de compras con anti-IDOR (`403`), URLs firmadas temporales solo tras verificar derechos, delegación de estudio solo `DRAFT`, moderación y feature flags administrativos.
- Verificado con 1,747 pruebas totales (1,742 Node.js en 147 suites incluyendo 244 HTTP tests en `main.test.ts` + 5 Python IA), 12/12 escenarios de demostración y E2E en navegador desktop (`1440x900`) y móvil (`390x844`) sobre `#view-media-vault`.
- Estado de producción: `NOT READY FOR PRODUCTION (BLOCKED)`. Detenido antes de Fase 113 según Regla 10.
"""
    dec.write_text(dt, encoding="utf-8")

print("DOCS_112_UPDATED_OK")
