# 05 — Experiencia de Exploración y Salas

- **Acceso seguro:** El catálogo y las salas públicas requieren validar el age-gate +18; las salas privadas y exclusivas están protegidas en backend (`LiveKitSfuService` y `PrivateSessionController`) verificando sesión, mayoría de edad y lista de invitados (`allowedViewerIds`).
- **Separación de datos:** No se expone `canPublish: true` a espectadores, estudios, moderadores ni administradores, y se conservan los estados visuales claros de transmisión (`CONNECTING`, `LIVE`, `RECONNECTING`, `DISCONNECTED`, `ENDED`, `ERROR`).
