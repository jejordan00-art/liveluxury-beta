# Esquema Canónico de Eventos de Seguridad (`NormalizedSecurityEvent`)

- `eventId`: Identificador único (`sev_<hex>`).
- `timestampUtc`: Marca de tiempo ISO-8601 UTC.
- `service`: Servicio emisor (`auth-service`, `streaming-ingest`, `private-media-gateway`, `secret-scanner`, `ai-soc-analyst-45`).
- `environment`: `'STAGING' | 'TESTING'` (nunca producción sin aprobación).
- `eventType`: Enum cerrado de 9 tipos de eventos críticos.
- `severity`: `'P0' | 'P1' | 'P2' | 'P3'`.
- `pseudonymousActorId`: Identificador seudonimizado del actor.
- `sanitizedDetails`: Metadatos filtrados por el motor de redacción automática.
- `isSyntheticTestEvent`: Booleano explícito para separar telemetría sintética de tráfico real.
