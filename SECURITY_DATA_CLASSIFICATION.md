# Clasificación de Datos de Seguridad y Privacidad

- **Nivel 0 (Público):** Catálogo de idiomas, estado `/health`, metadatos públicos de plataforma.
- **Nivel 1 (Interno Operativo):** Eventos normalizados seudonimizados (`pseudonymousActorId`), métricas agregadas SOC.
- **Nivel 2 (Confidencial):** Contenido privado de creadoras, reportes de incidentes, evidencias selladas SHA-256.
- **Nivel 3 (Restringido / Prohibido en Logs):** Contraseñas, códigos MFA, stream keys en texto plano, secretos API, tarjetas, documentos de identidad. Auto-redactados como `[REDACTED_BY_LOGGING_STANDARD]`.
