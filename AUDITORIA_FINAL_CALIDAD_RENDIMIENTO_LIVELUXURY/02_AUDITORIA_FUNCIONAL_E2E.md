# 02. Auditoría Funcional de Extremo a Extremo (6 Roles + Visitante)

| Actor | Flujos verificados | Evidencia | Estado |
| --- | --- | --- | --- |
| Visitante | Landing `#view-landing`, barrera 18+, modal legal `#modal-legal-doc` (Privacidad/Términos), casillas desmarcadas en `#modal-auth` | Verificado en navegador real (`http://127.0.0.1:8084/platform_showcase.html`) | `PASS` |
| `VIEWER` | Login cookie `HttpOnly`, sesión, billetera, propinas sandbox, tickets, bloqueo de `#admin-only-wallet-tools` y escalación (`403`) | `auth-http-security.test.ts` (`8/8`), navegador (`adminVisOnWallet: false`), `commercial-financial-audit.test.ts` (`3/3`) | `PASS` |
| `MODEL` | KYC sandbox (`KycOrchestrator`), permisos de sala, ingestión OBS/WHIP simulada, reparto 80/20, contratos agencia | `kyc-orchestrator.test.ts`, `live-streaming-orchestrator.test.ts`, `agency-talent-engine.test.ts` | `PASS` (Sandbox) |
| `STUDIO` | Panel estudio, aislamiento multi-estudio en soporte y transacciones (`403` ante recursos ajenos) | `support-operations-hub.test.ts` (`15/15`), `commercial-financial-audit.test.ts` | `PASS` (Sandbox) |
| `MODERATOR` | Denuncias privadas, bloqueos, moderación HITL, restricción `403` sobre conciliación financiera | `operational-safety-service.test.ts`, `commercial-financial-audit.test.ts` | `PASS` |
| `ADMIN` / `SUPER_ADMIN` | Conciliación, auditoría inmutable, logs globales, soporte interno, revisión KYC | `auth-http-security.test.ts`, `compliance-controller.test.ts`, `ops-observability` | `PASS` |
