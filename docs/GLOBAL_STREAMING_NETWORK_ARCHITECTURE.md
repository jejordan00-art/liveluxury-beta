# Arquitectura Global de Red de Streaming 51.0

- Motor: `apps/api/src/streaming-network/streaming-network-engine.ts` (`StreamingNetworkEngine`).
- Flujo canónico: `MODELO AUTORIZADO -> INGESTA -> VALIDACIÓN DE SESIÓN -> DISTRIBUCIÓN -> AUTORIZACIÓN DEL ESPECTADOR -> REPRODUCTOR`.
