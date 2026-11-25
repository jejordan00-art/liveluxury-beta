# Protección contra DDoS y Disponibilidad

- Rate-limiting básico activo en API (`120 req/min/IP`) y límite de payload `1 MB`.
- Para producción comercial se requiere mitigación L3/L4/L7 en edge CDN/WAF antes de abrir tráfico público.
