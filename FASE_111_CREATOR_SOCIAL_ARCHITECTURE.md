# FASE 111 — CREATOR SOCIAL & SUBSCRIPTION ARCHITECTURE (92.0)

## 1. Matriz de Ingeniería Inversa Funcional (Legítima)
| REFERENCIA | FUNCIONALIDAD PÚBLICA | BENEFICIO | LIMITACIÓN | DISEÑO ORIGINAL | MÓDULO |
|---|---|---|---|---|---|
| OnlyFans / Fanvue | Feed mixto (Público, Suscriptores, PPV) | Conversión clara sin salir del perfil | Separación frecuente de streaming | Perfil social + sala webcam unificados bajo una misma cuenta | `CreatorSocialSubscriptionEngine` + `#view-creator-social` |
| Patreon | Niveles/planes mensuales con beneficios | Precios transparentes y cancelación clara | No integra sala en vivo nativa | Planes `SANDBOX_TOKENS` con vigencia 30 días y cancelación | `subscribeSandbox` / `cancelSubscription` |

## 2. Reutilización
- Reutiliza `ProductionHardeningSuperAdminEngine`, `CreatorStreamingWorkspaceEngine`, `TrustSafetyModerationCenterEngine` y `CreatorPublicProfileCenterEngine` (`duplicatesLedgerOrAuth: false`).
