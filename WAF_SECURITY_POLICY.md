# Política WAF y Protección Perimetral

- Límite estricto de tamaño de cuerpo HTTP (`1 MB` en `main.ts`, respuesta `413 PAYLOAD_TOO_LARGE`).
- Rate-limiting en memoria (`120 req/min` por IP).
- Pendiente para producción real: despliegue de WAF perimetral externo (Cloudflare / AWS WAF) con reglas OWASP CRS.
