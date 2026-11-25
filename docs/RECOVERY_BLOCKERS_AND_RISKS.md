# Bloqueadores y Riesgos de Recuperación para Producción

1. **Sin infraestructura HA productiva contratada:** Existen SPOFs de servidor, DB y almacenamiento (`highAvailabilityProdVerified: false`).
2. **Sin PITR / WAL archiving cloud:** `pitrSupportedInCurrentInfra: false`.
3. **Sin inmutabilidad WORM verificada:** `immutableVerified: false`.
4. **Sin pruebas de failover productivo real:** Solo failover simulado en staging.
