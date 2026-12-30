# 02 — Comparativa de Proveedores SMTP / API Transaccional

> **Nota:** Las políticas de uso aceptable (AUP) sobre plataformas para adultos deben verificarse y aprobarse por escrito con el proveedor antes de contratar.

| Proveedor | API + SMTP | Webhooks Rebotes/Quejas | Restricción Contenido Adulto (AUP) | Recomendación |
|---|---|---|---|---|
| **Amazon SES** | Sí | Sí (SNS) | Requiere solicitud de salida de sandbox y revisión de caso de uso | Evaluar si la empresa tiene entidad/AUP aprobada |
| **Postmark** | Sí | Sí | Estricto en AUP; solo estrictamente transaccional si es aprobado | Evaluar solo para correos de cuenta/seguridad tras confirmación escrita |
| **SendGrid** | Sí | Sí | Revisión de cumplimiento / AUP requerida | Alternativa estándar tras validación escrita |
| **Mailgun** | Sí | Sí | Revisión AUP y reputación dedicada | Alternativa compatible para subdominio dedicado |
| **Resend** | Sí (REST/SMTP) | Sí | Sujeto a revisión AUP | Muy buena DX; confirmar elegibilidad comercial antes de contratar |

- **Recomendación técnica:** Utilizar un **subdominio transaccional dedicado** (ej. `mail.<DOMINIO_OFICIAL>`) vía adaptador `EmailProviderAdapter` con **Amazon SES** o **Mailgun/SendGrid** únicamente tras aprobación explícita de su equipo de cumplimiento/AUP para contenido adulto transaccional.
