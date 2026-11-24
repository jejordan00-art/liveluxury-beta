# Motor de Configuración Regional Versionado

## 1. Reglas de Versionado Inmutable
- Cada modificación en banderas o políticas territoriales incrementa `configVersion`, registra responsable (`updatedBy`), timestamp UTC y firma `snapshotHash` SHA-256.
- Las reglas críticas de cumplimiento viven exclusivamente en backend; el frontend solo recibe proyecciones de lectura.
- Invariante inviolable: `realPaymentsEnabled` permanece forzado en `false` por Regla 7.
