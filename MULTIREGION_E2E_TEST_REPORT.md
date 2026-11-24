# Reporte de Validación E2E Multirregión (5 Flujos Obligatorios)

- **Flujo A (Colombia):** `HABILITADO_PARA_STAGING`, `es-CO`, COP visual / USD base, `America/Bogota`, acceso staging aprobado.
- **Flujo B (EE.UU. & Texas):** `US` y subdivisión `US-TX` evaluados de forma separada con restricciones estatales adicionales.
- **Flujo C (Brasil):** `pt-BR`, BRL visual en staging, LGPD pendiente de validación.
- **Flujo D (Europa Diferenciada):** `ES` (`es-ES`, `Europe/Madrid`) y `DE` (`de-DE`, `Europe/Berlin`, JMStV/KJM) tratados como jurisdicciones independientes.
- **Flujo E (Territorio Sintético Restringido `XX-RESTRICTED`):** Bloqueo confirmado en backend (403), pagos deshabilitados y auditoría registrada.
