# Evaluación Criptográfica del Tráfico de Traducción

## 1. Esquema Criptográfico
- **En Tránsito:** TLS 1.3 con cifrado ECDHE-RSA-AES128-GCM-SHA256 para todas las llamadas internas y externas.
- **En Caché:** Registros de caché indexados mediante resúmenes criptográficos SHA-256 no reversibles.
- **Integridad de Glosario:** Firmas de comprobación para garantizar que ninguna entidad no autorizada pueda inyectar términos maliciosos en los diccionarios.
