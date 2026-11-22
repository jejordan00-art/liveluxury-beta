# Analítica de Ganancias de Creadoras y Estudios
## Fase 52 — LiveLuxury Business Intelligence

### Reglas de Liquidación y Seguridad de Datos
1. **Aislamiento Multi-Tenant (ABAC/RBAC)**: Ninguna creadora puede visualizar las ganancias, horas transmitidas o retiros de otra creadora.
2. **Estudios y Agencias**: Solo pueden visualizar las métricas consolidadas de modelos con `SplitAgreement` activo y firmado digitalmente.
3. **Frecuencia de Liquidación**: Días 15 y fin de mes a las 00:00 COT.
4. **Moneda de Liquidación**: Denominada canónicamente en USD ($).\n