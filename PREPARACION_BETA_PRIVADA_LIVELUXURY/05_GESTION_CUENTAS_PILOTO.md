# 05. Gestión de Cuentas Piloto (6 Roles)

| Rol | Alta / Verificación | Permisos y límites | Suspensión / Revocación |
| --- | --- | --- | --- |
| `VIEWER` | Invitación en `cohort-c` + barrera 18+ + registro explícito | Exploración, chat, billetera sandbox, soporte | `revokeParticipant` / suspensión en `AuthService` |
| `MODEL` | Invitación en cohorte creadoras + **KYC obligatorio** (`kycVerified: false` al canjear) | Creator Studio, ganancias sandbox 80/20 | Revocación inmediata; sin bypass de KYC |
| `STUDIO` | Invitación aprobada + aislamiento multi-estudio | Gestión de modelos vinculadas y tickets de su estudio | Aislamiento estricto (`403` entre estudios) |
| `MODERATOR` | Alta interna controlada | Consola HITL, denuncias, sanciones | Bloqueado en finanzas y admin (`403`) |
| `ADMIN` | Alta interna restringida (`NO` vía invitación pública) | Soporte interno, KYC, conciliación sandbox, emitir/revocar invitaciones | Trazabilidad inmutable; bloqueado en `SUPER_ADMIN` |
| `SUPER_ADMIN` | Alta interna máxima autoridad | Vista de seguridad `Fase 133`, gobierno global | Flags reales bloqueados (`false`) |
