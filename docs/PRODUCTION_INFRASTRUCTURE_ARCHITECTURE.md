# Arquitectura Operativa de Infraestructura Productiva

- Separa claramente Frontend/CDN (activos públicos + URLs firmadas para privados), API Node.js stateless, Microservicio IA Python FastAPI, PostgreSQL gestionado con réplicas/backups cifrados, Redis para colas/rate-limit y nodos dedicados WebRTC SFU/TURN.
- **Advertencia de Hosting:** Un hosting compartido tradicional NO soporta SFU/TURN ni WebSockets persistentes; se exige VPS/clúster dedicado (`BLK-INF-003`).
