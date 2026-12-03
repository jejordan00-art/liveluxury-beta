from pathlib import Path

ROOT = Path(r"d:/proyectos/webcams")

ps = ROOT / "docs/PROJECT_STATE.md"
t = ps.read_text(encoding="utf-8")
t = (
    t.replace("Fase 114", "Fase 115")
    .replace("D252", "D253")
    .replace("1,753", "1,756")
    .replace("1,748", "1,751")
    .replace("95.0", "96.0")
)
ps.write_text(t, encoding="utf-8")

dec = ROOT / "docs/DECISIONS.md"
dt = dec.read_text(encoding="utf-8").rstrip()
if "## D253:" not in dt:
    dt += """

## D253: Fase 115 — AI Platform Global Administrative Command Center, Enterprise Module Registry & Feature Flag Control 96.0
- Implementado `GlobalAdminCommandCenterEngine` (`apps/api/src/global-admin-command/global-admin-command-engine.ts`) reutilizando `ProductionHardeningSuperAdminEngine`, `CreatorStreamingWorkspaceEngine`, `CreatorSocialSubscriptionEngine`, `PremiumMediaVaultEngine`, `MonetizedMessagingFanCenterEngine` y `SubscriptionsVipBillingEngine` (`duplicatesAdminOrLedgerEngine: false`).
- Consolidado registro único de módulos con validación de dependencias (`409 MISSING_DEPENDENCY`), rollback seguro, propagación real de feature flags, control global de transmisión para `ADMIN` con `broadcast.manage_global` sujeto a `broadcast.security_lock` exclusivo `SUPER_ADMIN`, monitoreo de salud, auditoría inmutable y separación por 6 roles (`403` fuera de alcance).
- Verificado con 1,756 pruebas totales (1,751 Node.js en 147 suites incluyendo 247 HTTP tests en `main.test.ts` + 5 Python IA), 12/12 escenarios de demostración y E2E en navegador desktop (`1440x900`) y móvil (`390x844`) sobre `#view-global-admin`.
- Estado de producción: `NOT READY FOR PRODUCTION (BLOCKED)`. Detenido antes de Fase 116 según Regla 10.
"""
    dec.write_text(dt, encoding="utf-8")

print("DOCS_115_UPDATED_OK")
