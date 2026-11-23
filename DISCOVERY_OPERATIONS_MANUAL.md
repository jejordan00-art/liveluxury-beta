# Manual de Operaciones de Descubrimiento y Búsqueda 35.0

## 1. Procedimientos para Operadores y SRE
- **Auditoría de Índices:** Inspección periódica de tamaño de índice canónico y consultas con latencia anómala.
- **Mantenimiento de Taxonomía:** Aprobación de nuevas etiquetas por personal de moderación autorizado.
- **Reindexación Zero-Downtime:** Uso del mecanismo de doble buffer (`startStagingReindex()` y `commitStagingSwap()`) sin interrumpir las consultas públicas.
- **Gestión de Incidentes:** Respuesta inmediata ante alertas de abuso o intentos de scraping masivo.
