from pathlib import Path

ROOT = Path(r"d:/proyectos/webcams")

ps = ROOT / "docs/PROJECT_STATE.md"
t = ps.read_text(encoding="utf-8")
t = (
    t.replace("Fase 110", "Fase 111")
    .replace("D248", "D249")
    .replace("1,741", "1,744")
    .replace("1,736", "1,739")
    .replace("91.0", "92.0")
)
ps.write_text(t, encoding="utf-8")

dec = ROOT / "docs/DECISIONS.md"
dt = dec.read_text(encoding="utf-8").rstrip()
if "## D249:" not in dt:
    dt += """

## D249: Fase 111 — Creator Subscription, Exclusive Content & Social Feed Center 92.0
- Implementado `CreatorSocialSubscriptionEngine` (`apps/api/src/creator-social/creator-social-engine.ts`) reutilizando `ProductionHardeningSuperAdminEngine`, `CreatorStreamingWorkspaceEngine`, `TrustSafetyModerationCenterEngine` y `CreatorPublicProfileCenterEngine` (`duplicatesLedgerOrAuth: false`).
- Unificado el perfil social del creador con su sala webcam (`webcamOnline: false`, `broadcastEnabled: false`, máx `1920x1080`), separación estricta `FOLLOWERS` vs `SUBSCRIBERS`, visibilidad backend (`PUBLIC`, `FOLLOWERS`, `SUBSCRIBERS`, `PAY_PER_VIEW`, `PRIVATE_DRAFT`, `UNDER_REVIEW`, `ARCHIVED`) sin fuga de `signedMediaUrl` antes de pago/suscripción, planes sandbox 30 días, desbloqueo PPV idempotente (`realMoneyEnabled: false`), delegación de estudio solo `DRAFT` y feature flags administrativos.
- Verificado con 1,744 pruebas totales (1,739 Node.js en 147 suites incluyendo 243 HTTP tests en `main.test.ts` + 5 Python IA), 12/12 escenarios de demostración y E2E en navegador desktop (`1440x900`) y móvil (`390x844`) sobre `#view-creator-social`.
- Estado de producción: `NOT READY FOR PRODUCTION (BLOCKED)`. Detenido antes de Fase 112 según Regla 10.
"""
    dec.write_text(dt, encoding="utf-8")

print("DOCS_111_UPDATED_OK")
