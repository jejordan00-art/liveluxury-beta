# 09 — Pruebas Multiusuario (6 Roles Sintéticos)

Ejecutadas en `apps/api/src/streaming/livekit-sfu-service.test.ts` (**4/4 aprobadas**):

| Caso Probado | Resultado Verificado |
|---|---|
| Modelo titular con KYC `APPROVED` en su sala | `200`, `canPublish: true`, `canSubscribe: true` |
| Modelo ajena en sala de otra creadora | `200`, `canPublish: false` |
| `VIEWER` en sala pública | `200`, `canPublish: false`, `canSubscribe: true` |
| `STUDIO` autorizado / no autorizado | Autorizado `canPublish: false`; ajeno `403` |
| `MODERATOR`, `ADMIN`, `SUPER_ADMIN` | `canPublish: false` (sin permiso automático de media) |
| `VIEWER` sin permiso en sala `PRIVATE` | `403 Acceso denegado` |
| Suspensión de cuenta y verificación en otra sala | Token revocado e inválido (`valid: false`) |
| Credenciales efímeras `coturn` HMAC-SHA1 | Generadas sin secreto permanente expuesto |
| Webhooks firmados y deduplicación por `event.id` | Firma inválida `401`; duplicado ignorado sin corrupción |

- **Pendiente en vivo:** Prueba multiusuario con **audio y video real** sobre servidor LiveKit SFU + `coturn` desplegados en GCP (`BLOQUEADA_EXTERNA`).
