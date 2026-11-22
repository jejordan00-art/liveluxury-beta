# Safe Database Migration & Zero-Downtime Plan 31.0

1. **Fase de Expansión (Expand):** Se añaden nuevas columnas o tablas sin eliminar ni renombrar elementos existentes.
2. **Fase de Escritura Dual (Dual-Write):** Los adaptadores de compatibilidad escriben tanto en las tablas históricas como en los esquemas canónicos.
3. **Fase de Backfill:** Sincronización asíncrona de datos históricos con verificación de sumas de comprobación SHA-256.
4. **Fase de Contracción (Contract):** Los motores leen exclusivamente de las entidades canónicas; los esquemas antiguos se archivan de manera segura.
