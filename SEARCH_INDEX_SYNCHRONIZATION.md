# Sincronización Incremental y Eventos del Índice

## 1. Ciclo de Vida de Eventos Soportados
- `PROFILE_CREATED` / `PROFILE_UPDATED`: Ingesta o actualización atómica del documento de búsqueda.
- `VERIFICATION_APPROVED`: Habilita al creador en el índice si cumple 18+ y KYC.
- `STREAM_STARTED`: Modifica el estado a `LIVE` y actualiza espectadores en tiempo real.
- `STREAM_ENDED`: Restaura el estado a `OFFLINE`, reinicia audiencia a 0 e invalida caché.
- `ACCOUNT_SUSPENDED`: Purga instantáneamente al creador del índice canónico y de las recomendaciones.
- `CONSENT_REVOKED`: Retira inmediatamente cualquier dato personalizado del espectador.
