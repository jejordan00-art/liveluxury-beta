# Reporte de Seguridad y Blindaje del Buscador

## 1. Vectores Mitigados
- **Inyección SQL / NoSQL / Script:** Todas las entradas se normalizan y escapan; no se evalúan consultas en texto plano con intérpretes no tipados.
- **Rate Limiting:** Máximo 120 consultas/minuto por dirección IP antes de aplicar `429 Too Many Requests`.
- **Mitigación de Scraping:** Respuestas paginadas con límite estricto de 50 elementos por página y ocultamiento de datos no públicos.
