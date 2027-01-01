# 12. Retención y Eliminación de Información

## Estado Actual en Código y Esquema
- `apps/api/src/data-governance/data-governance-engine.ts` define `DataInventoryItem.maxRetentionDays` y `retentionPolicy` en el inventario interno, además de `TombstoneMarker` (`tombstoneToken`, `deletedAt`, `retentionExpiresAt`) para marcar borrados (`ERASURE`) frente a copias de seguridad inmutables.
- `packages/database/schema.sql` define las 26 tablas base (`users`, `verifications`, `ledger_transactions`, `settlements`, `infractions`, `audit_logs`, etc.), pero **no existen jobs cron productivos ni políticas jurídicas aprobadas de purga automática por categoría**.

## Brechas y Criterios Sujetos a Validación Jurídica
| Categoría | Estado actual | Requisito pendiente |
| --- | --- | --- |
| Cuentas inactivas y perfiles | Sin purga automática aprobada | Definir plazo legal y flujo de anonimización (`NEEDS_LEGAL_REVIEW`) |
| Documentos KYC / USC 2257 | Hashes HMAC en backend; sin flujo productivo | Confirmar plazos legales mínimos por jurisdicción (`NEEDS_LEGAL_REVIEW`) |
| Sesiones y registros técnicos | TTL en Redis adapter (`redis-adapter.ts`) | Validar plazo de retención de logs de seguridad (`NEEDS_LEGAL_REVIEW`) |
| Registros financieros (`ledger_transactions`, `settlements`) | Inmutables en ledger | Confirmar plazo fiscal/contable mínimo de conservación (`NEEDS_LEGAL_REVIEW`) |
| Tickets, moderación y backups | Sin política jurídica aprobada | Validar con asesoría legal antes de habilitar borrados reales |

- **Estado:** Mecanismo técnico `TombstoneMarker` `PASS`; política y plazos legales `NEEDS_LEGAL_REVIEW`.
