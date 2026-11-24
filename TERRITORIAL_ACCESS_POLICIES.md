# Políticas de Acceso Territorial y Anti-Elusión

## 1. Separación de Señales
El motor distingue seis campos independientes: `declaredCountry`, `verifiedResidencyCountry`, `billingCountry`, `inferredTechRegion`, `preferredLanguage` y `displayCurrency`.
- La geolocalización por IP nunca se toma como prueba absoluta de residencia.
- Cambiar el país en el navegador jamás anula una restricción detectada por señales autoritativas en backend (`FRONTEND_BYPASS_BLOCKED`, HTTP 403).
- No se documentan ni fomentan métodos para evadir bloqueos regionales.
