from pathlib import Path

ROOT = Path(r"d:/proyectos/webcams")

ps = ROOT / "docs/PROJECT_STATE.md"
t = ps.read_text(encoding="utf-8")
t = (
    t.replace("Fase 113", "Fase 114")
    .replace("D251", "D252")
    .replace("1,750", "1,753")
    .replace("1,745", "1,748")
    .replace("94.0", "95.0")
)
ps.write_text(t, encoding="utf-8")

dec = ROOT / "docs/DECISIONS.md"
dt = dec.read_text(encoding="utf-8").rstrip()
if "## D252:" not in dt:
    dt += """

## D252: Fase 114 — AI Platform Advanced Subscriptions, VIP Memberships, Creator Revenue & Recurring Billing Center 95.0
- Implementado `SubscriptionsVipBillingEngine` (`apps/api/src/subscriptions-billing/subscriptions-billing-engine.ts`) reutilizando `CreatorStreamingWorkspaceEngine` y `CreatorSocialSubscriptionEngine` (`duplicatesLedgerOrSubscriptionEngine: false`).
- Soportados planes `FREE` / `MONTHLY` / `VIP` (con `includesPpv: false` e insignia comercial separada de KYC), promociones con validación de expiración (`422 PROMO_EXPIRED`), checkout sandbox con consentimiento de recurrencia (`400`) e idempotencia (`realMoneyEnabled: false`), renovación, cancelación sin fricción, expiración por reloj, reembolso con revocación, reparto contractual Estudio/Creador (`403` estudio no vinculado) y feature flags administrativos.
- Verificado con 1,753 pruebas totales (1,748 Node.js en 147 suites incluyendo 246 HTTP tests en `main.test.ts` + 5 Python IA), 10/10 escenarios de demostración y E2E en navegador desktop (`1440x900`) y móvil (`390x844`) sobre `#view-subscriptions-billing`.
- Estado de producción: `NOT READY FOR PRODUCTION (BLOCKED)`. Detenido antes de Fase 115 según Regla 10.
"""
    dec.write_text(dt, encoding="utf-8")

print("DOCS_114_UPDATED_OK")
