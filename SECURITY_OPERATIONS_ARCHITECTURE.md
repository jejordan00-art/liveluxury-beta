# Arquitectura del Centro de Operaciones de Seguridad (SOC 45.0)

## Principios Arquitectónicos
1. **Sin duplicación de servicios centrales:** `SecurityOperationsEngine` se integra directamente con `StudioAutomationEngine` (aislamiento multi-tenant) y `RevenueAssuranceEngine` (integridad de webhooks financieros).
2. **Defensa en profundidad (Defense-in-Depth):**
   - Capa 1: Validación de entrada, redacción de secretos en logs y bloqueo de extensiones peligrosas.
   - Capa 2: Correlación de eventos de autenticación (ATO) y revocación instantánea de stream keys SHA-256.
   - Capa 3: Aislamiento de archivos privados y control de acceso entre estudios.
   - Capa 4: AI SOC Security Analyst 45.0 bajo HITL estricto (solo lectura / recomendación).
