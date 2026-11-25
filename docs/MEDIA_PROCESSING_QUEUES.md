# Colas Asíncronas de Procesamiento Multimedia (`MediaProcessingJob`)

- Estados: `PENDIENTE`, `VALIDANDO`, `EN_COLA`, `PROCESANDO`, `COMPLETADO`, `FALLIDO`, `CANCELADO`.
- Escenario 8 verificado: archivo corrupto produce estado `FALLIDO` sin pérdida de otros activos ni publicación accidental.
