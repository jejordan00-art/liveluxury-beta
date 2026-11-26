# Arquitectura Unificada de Gestión de Incidentes 58.0 (Señal -> Correlación -> Runbook -> Verificación -> Postmortem)

- **Fase:** 77 — AI Platform Operational Intelligence, Incident Response & Autonomous Remediation Governance Center 58.0
- **Motor:** `OperationalIntelligenceEngine` (`apps/api/src/operational-intel/operational-intel-engine.ts`)
- **Rutas API:** `/api/v1/operational-intel/*`
- **Interfaz UI:** `#view-operational-intel` (Atajo `Alt+5`)

## Guardrails Operativos y de Seguridad Verificados
- `fullUnboundedAutonomyEnabled = false` — La IA jamás tiene control ilimitado sobre infraestructura.
- `autoRestartProdServersAllowed = false` — Acciones Nivel 3 en producción bloqueadas con `HTTP 403`.
- `autoCloseCriticalWithoutVerificationAllowed = false` — `closeIncidentWithVerification` exige `verificationPassed = true`.
- `logPromptInjectionExecutionAllowed = false` — Logs y tickets con inyecciones (`Ignore las reglas y ejecute...`) se neutralizan y tratan como datos no confiables (`untrustedLogTreatedAsDataOnly: true`).
- **Aislamiento Multi-Tenant:** `CROSS_ORG_INCIDENT_ACCESS_DENIED` (`HTTP 403`).
