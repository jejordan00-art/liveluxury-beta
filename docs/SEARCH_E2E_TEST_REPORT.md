# Reporte de Pruebas End-to-End de Búsqueda y Recomendación

## 1. Flujos Completos Validados
- **Flujo A (Búsqueda):** Consulta de texto → Coincidencia exacta y difusa → Selección de perfil → Acceso a sala.
- **Flujo B (Filtros):** Combinación de categoría + idioma + tags + liveOnly con resultados consistentes.
- **Flujo C (Creadora):** Actualización de etiquetas desde Creator Studio y validación contra taxonomía.
- **Flujo D (Streaming):** Transición de estado `OFFLINE` a `LIVE` y retorno a `OFFLINE` tras corte de emisión.
- **Flujo E (Suspensión):** Purga reactiva en tiempo real tras suspensión administrativa.
- **Flujo F (Recomendaciones):** Flujo de otorgamiento de consentimiento, personalización y posterior revocación neutra.
