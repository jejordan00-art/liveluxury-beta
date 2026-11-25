# Pipeline Centralizado de Eventos de Seguridad

1. **Ingesta:** `SecurityOperationsEngine.ingestSecurityEvent()` o `POST /api/v1/security-ops/events`.
2. **Sanitización Obligatoria:** Cualquier clave en `['password', 'mfacode', 'mfa_code', 'token', 'secret', 'streamkey', 'stream_key', 'cardnumber', 'id_document']` es reemplazada por `[REDACTED_BY_LOGGING_STANDARD]`.
3. **Normalización y Correlación:** Etiquetado con `correlationId`, evaluación de reglas ATO y persistencia en memoria de staging.
4. **Separación de Pruebas:** Todos los eventos sintéticos se marcan con `isSyntheticTestEvent: true`.
