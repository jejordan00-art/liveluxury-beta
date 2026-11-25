# Arquitectura de Producción Multimedia y DAM 48.0

- Motor: `apps/api/src/creator-media-dam/creator-media-dam-engine.ts` (`CreatorMediaDamEngine`).
- 6 endpoints REST montados bajo `/api/v1/creator-media-dam/*`.
- Separación física/lógica entre originales inmutables (`originalImmutable: true`), versiones paramétricas no destructivas, cola de trabajos y enlaces privados firmados HMAC.
