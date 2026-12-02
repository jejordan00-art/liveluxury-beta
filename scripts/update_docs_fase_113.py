from pathlib import Path

ROOT = Path(r"d:/proyectos/webcams")

ps = ROOT / "docs/PROJECT_STATE.md"
t = ps.read_text(encoding="utf-8")
t = (
    t.replace("Fase 112", "Fase 113")
    .replace("D250", "D251")
    .replace("1,747", "1,750")
    .replace("1,742", "1,745")
    .replace("93.0", "94.0")
)
ps.write_text(t, encoding="utf-8")

dec = ROOT / "docs/DECISIONS.md"
dt = dec.read_text(encoding="utf-8").rstrip()
if "## D251:" not in dt:
    dt += """

## D251: Fase 113 — AI Platform Monetized Private Messaging, PPV Chat & Fan Relationship Center 94.0
- Implementado `MonetizedMessagingFanCenterEngine` (`apps/api/src/monetized-messaging/monetized-messaging-engine.ts`) reutilizando `RealtimeChatCommunicationEngine`, `CreatorStreamingWorkspaceEngine`, `CreatorSocialSubscriptionEngine`, `PremiumMediaVaultEngine` y `TrustSafetyModerationCenterEngine` (`duplicatesMessagingEngine: false`).
- Soportados bandeja profesional por filtros, mensajes PPV con precio canónico en backend, compra sandbox idempotente (`realMoneyEnabled: false`), URLs firmadas solo tras desbloqueo, respuestas rápidas, promociones respetando bloqueos, etiquetas privadas de fans, privacidad estricta frente a `STUDIO`/`MODERATOR`/`ADMIN` (`403`) y feature flags administrativos.
- Verificado con 1,750 pruebas totales (1,745 Node.js en 147 suites incluyendo 245 HTTP tests en `main.test.ts` + 5 Python IA), 12/12 escenarios de demostración y E2E en navegador desktop (`1440x900`) y móvil (`390x844`) sobre `#view-monetized-messaging`.
- Estado de producción: `NOT READY FOR PRODUCTION (BLOCKED)`. Detenido antes de Fase 114 según Regla 10.
"""
    dec.write_text(dt, encoding="utf-8")

print("DOCS_113_UPDATED_OK")
