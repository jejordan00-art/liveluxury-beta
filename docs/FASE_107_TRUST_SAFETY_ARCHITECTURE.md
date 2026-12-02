# FASE 107 — AI PLATFORM ADVANCED TRUST & SAFETY OPERATIONS 88.0 ARCHITECTURE

## 1. Integración Canónica (Sin Duplicación)
- **Motor Principal**: `TrustSafetyModerationCenterEngine` (`apps/api/src/trust-safety-ops/trust-safety-ops-engine.ts`).
- **Reutilización Directa**:
  - `ProductionHardeningSuperAdminEngine` (RBAC/ABAC `CanonicalRole82`, flags `broadcast_enabled=false`, `broadcast_resolution_selection_enabled=false`, tope `1920x1080`).
  - `IdentityOnboardingComplianceEngine` (KYC/KYB, mayoría de edad 18+, consentimiento).
  - `duplicatesTrustSafetyOrChat: false`, `realMoneyEnabled: false`.

## 2. Capacidades Implementadas
1. **Cola de Incidentes y Denuncias (10 Estados)**: `NEW -> TRIAGED -> ASSIGNED -> UNDER_REVIEW -> WAITING_FOR_INFORMATION -> ESCALATED -> ACTION_REQUIRED -> RESOLVED -> APPEALED -> CLOSED`.
2. **Sanciones en Sala y Globales**:
   - `MUTE` con expiración automática y bloqueo efectivo en `evaluateChatMessage`.
   - `ROOM_BAN` limitado a sala propia (`MODEL`) o estudio propio (`STUDIO`); `403` fuera de alcance.
   - `GLOBAL_SUSPENSION` / `GLOBAL_BAN` exclusivos de `ADMIN` / `SUPER_ADMIN`.
3. **Anti-Spam, Filtros y Contenido No Consensual**:
   - Rate limit deslizante (`> 5` mensajes en 10s).
   - Filtros configurables (`FLAG`, `BLOCK`, `AUTO_MUTE`).
   - Restricción global inmediata de contenido no consensual (`restrictNonConsensualContent`).
4. **Apelaciones, Auditoría y Copiloto 88.0**:
   - Flujo trazable de apelaciones con resolución exclusiva de `ADMIN` / `SUPER_ADMIN`.
   - Auditoría inmutable en memoria con acceso restringido a staff de moderación.
   - `Copilot 88.0` estrictamente asesor (`advisoryOnly: true`, `executed: false`) con bloqueo `403` a comandos prohibidos.
