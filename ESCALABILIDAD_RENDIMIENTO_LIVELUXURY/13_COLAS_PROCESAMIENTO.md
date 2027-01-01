# 13. Colas y Procesamiento Asíncrono

- **Implementado:** `apps/api/src/notifications/email-queue-service.ts` (cola en memoria con backoff exponencial, supresión por rebotes y deduplicación).
- **Idempotencia:** `idempotencyKey` en `LedgerEngine` y `processedWebhookIds` en `CommercialPaymentOrchestrator` y `KycOrchestrator`.
- **Criterio:** No se introduce una plataforma de mensajería adicional (RabbitMQ/Kafka) sin evidencia de necesidad; al pasar a múltiples instancias se recomienda persistencia en PostgreSQL/Redis.
