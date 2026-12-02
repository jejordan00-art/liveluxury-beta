# FASE 108 — CHAT BENEFITS, RECHARGE COLORS & BADGES (89.0)

## Política de Colores por Recarga Confirmada
- **Vigencia explícita**: **30 días** (`validityDays: 30`) desde la activación de una recarga `CONFIRMED`.
- **Recargas `PENDING`**: nunca activan color (`recordSandboxRecharge` retorna `null`).
- **Reversión (`REVERSED`)**: desactiva el beneficio inmediatamente.
- **Expiración**: verificada por reloj (`getActiveColorBenefit`) y renovable/actualizable con nueva recarga elegible.
- **Niveles configurables (`ADMIN` / `SUPER_ADMIN`)**: `tier-rose` (100 tokens, `#f43f5e`), `tier-gold` (500 tokens, `#f59e0b`), `tier-diamond` (1500 tokens, `#38bdf8`).
- **Insignias verificables**: `MODEL_CREATOR`, `VERIFIED_STUDIO`, `MODERATOR`, `ACTIVE_MEMBERSHIP`, `IDENTITY_VERIFIED` (nunca comprables con tokens).
