# Motor de Enrutamiento Inteligente (Smart Routing)

- `findAuthorizedAvailableAgent` verifica disponibilidad real (`DISPONIBLE`), departamento y permisos granulares (`canAccessFinance`, `canAccessIdentityDocs`, `canAccessConfidentialCreatorSafety`).
- Tickets financieros jamás se enrutan a soporte general; reportes confidenciales de modelos solo se enrutan a `TRUST_SAFETY_SPECIALIST`.
