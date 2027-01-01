# 18. Decisiones Pendientes

1. **Entidad y Gobierno Legal:** Definir razón social, país de constitución, domicilio fiscal/legal, representante legal, correo de privacidad y designación de DPO / agente DMCA.
2. **Mercados de Lanzamiento:** Definir lista exacta de países/estados autorizados y bloqueados para espectadores, modelos y estudios.
3. **Aprobación Jurídica de Textos:** Validar Términos y Condiciones, Política de Privacidad (incluyendo `localStorage`), Normas de la Comunidad, contratos modelo-estudio y procedimiento DMCA/2257.
4. **Política de Retención y Notificación:** Aprobar plazos de conservación por categoría de dato y plazos/canales legales de notificación ante incidentes de seguridad.
5. **Contratación Externa (`PROD-01..03`):** Aprobar presupuesto y contratación de GCP Cloud SQL/Memorystore, LiveKit/coturn, Sumsub/Veriff, CCBill/Segpay y proveedor SMTP transaccional.

**Recomendación de Lanzamiento:** Mantener la plataforma exclusivamente en **beta controlada / modo sandbox** (`PAYMENT_MODE=sandbox`, `REAL_PAYMENTS_ENABLED=false`, `BROADCAST_ENABLED=false`, `ENFORCE_STRICT_SESSION_AUTH=true`). **No autorizar lanzamiento comercial** hasta cerrar `COMP-01..04`.
