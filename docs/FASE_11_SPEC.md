# Especificación FASE 11.A — Creadores y Directorio API (Backend)

## 1. Alcance y Arquitectura de la API de Creadores
- **Servicio y Controlador Backend (`apps/api/src/creators`)**:
  - Proveer el directorio oficial de creadores autorizados para espectadores autenticados con mayoría de edad verificada.
  - Excluir del directorio público o de búsqueda a cualquier creador que no tenga `kycStatus === 'APPROVED'` o cuyo consentimiento esté inactivo/revocado.
  - Endpoints de consulta:
    - Directorio filtrado con paginación, búsqueda por texto, filtro de estado (`isLive`) y categorías.
    - Obtención de perfil público de creador por slug (`/api/creators/:slug`).
    - Actualización de perfil artístico y tarifas por parte del propio creador autenticado.
    - Sistema de seguimiento / favoritos (`follow` / `unfollow`) por parte de espectadores.

## 2. Contratos y Tipos de Datos Backend
- `CreatorPublicProfile`: slug, displayName, bio, avatarUrl, category, tags, isLive, viewerCount, privateRatePerMinute, followersCount.
- `CreatorDirectoryQuery`: search, category, tag, isLiveOnly, page, limit.
- `UpdateCreatorProfileInput`: displayName, bio, avatarUrl, category, tags, privateRatePerMinute.
- `FollowActionResult`: creatorId, isFollowing, totalFollowers.

## 3. Criterios de Aceptación
- Validación de tarifas en rango permitido (30 a 300 créditos TEST).
- Protección RBAC: actualización de perfil restringida al titular (`MODEL`) o `ADMIN`.
- Cero fugas de información legal o sensible en el perfil público.
