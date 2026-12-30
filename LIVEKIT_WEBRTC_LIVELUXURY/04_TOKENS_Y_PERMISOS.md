# 04 — Tokens LiveKit y Matriz de Permisos (6 Roles)

Implementado en `apps/api/src/streaming/livekit-sfu-service.ts` (`issueAccessToken` y `verifyAccessToken`) complementando `apps/api/src/streaming/streaming-engine.ts`.

| Rol | `roomJoin` | `canPublish` | `canSubscribe` | `canPublishData` | `roomAdmin` | Restricción |
|---|---|---|---|---|---|---|
| `MODEL` | Sí | Solo en su propia sala (`creatorId === userId` y `kycStatus === 'APPROVED'`) | Sí | Sí | No | Bloqueado en salas ajenas |
| `VIEWER` | Sí | No | Sí | Sí | No | Exige `isAgeVerified` y permiso en sala privada |
| `STUDIO` | Solo sus modelos | No | Sí (si `studioId === userId`) | Sí | No | Bloqueado en estudios/modelos ajenos |
| `MODERATOR` | Sí | No | Sí | Sí | No | Moderación sin publicación automática |
| `ADMIN` | Sí | No | Sí | Sí | Sí | Sin publicación automática |
| `SUPER_ADMIN` | Sí | No | Sí | Sí | Sí | Sin publicación automática |

- **Validación estricta:** JWT `HS256` con `jti`, `exp <= 3600s`, verificación de cuenta no suspendida, token no revocado y coincidencia de `video.room`.
