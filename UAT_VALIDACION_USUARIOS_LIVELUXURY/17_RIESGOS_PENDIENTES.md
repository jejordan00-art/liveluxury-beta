# 17. Riesgos Pendientes

1. **Bloqueadores externos (`PROD-01..03`, `COMP-01..04`):** Sin Cloud SQL/Redis en vivo, sin pasarelas CCBill/Segpay reales, sin LiveKit/coturn/SMTP/KYC productivos y sin entidad/aprobación jurídica formal.
2. **Validación por personas externas reales:** Este UAT valida cuentas sintéticas y navegador real controlado; la aceptación formal por testers humanos invitados depende de la apertura controlada de staging.
3. **Observación móvil menor (`UX-MOB-01`):** Botón de avatar comprimido en `360×800` con sesión iniciada (sin impedir navegación ni generar overflow).
