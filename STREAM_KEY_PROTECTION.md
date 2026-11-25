# Protección del Ciclo de Vida de Stream Keys

- Emisión con entrega única (`rawKeyOnce`) y almacenamiento exclusivamente en hash SHA-256.
- Vista previa enmascarada (`maskedPreview`, ej. `sk_live_ab****ef12`).
- Revocación instantánea (`revokeStreamKeyByRawValue`) que rechaza inmediatamente cualquier intento de reutilización (`STREAM_KEY_REVOKED`, HTTP 403).
