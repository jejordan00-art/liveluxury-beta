# Flujo Controlado de Solicitudes de Reembolso

- Etapas: Solicitud -> Identificación segura -> Revisión por `FINANCE_SPECIALIST` -> Confirmación obligatoria del proveedor (`providerConfirmationId`) -> Conciliación -> Cierre.
- Verificado en tests: intentar marcar reembolsado sin confirmación de proveedor lanza `PROVIDER_CONFIRMATION_REQUIRED`; la IA recibe `AI_REFUND_FORBIDDEN`.
