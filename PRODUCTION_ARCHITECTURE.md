# PRODUCTION ARCHITECTURE SPECIFICATION
## PRODUCTION OPERATIONS & COMMERCIAL LAUNCH MANAGEMENT 30.0
### ARQUITECTURA DE INFRAESTRUCTURA PRODUCTIVA, RED Y ALTA DISPONIBILIDAD

---

### 1. DIAGRAMA DE TOPOLOGÍA PRODUCTIVA

```mermaid
flowchart TD
    Internet[Usuarios / Creadoras / Espectadores] --> Cloudflare[Cloudflare Edge Anycast WAF + TLS 1.3]
    Cloudflare -->|HTTP/HTTPS 443| NginxProxy[Nginx Reverse Proxy & Load Balancer]
    Cloudflare -->|WebRTC Media UDP| TurnRelay[coturn-relay-prod-01 (AX52 Dedicated)]
    
    NginxProxy -->|FastAPI / Node Cluster| ApiGateway[api-core-prod-01 (CPX41 8vCPU/16GB)]
    NginxProxy -->|WebSockets 443| ChatServer[Node.js Realtime Socket Engine]
    
    ApiGateway -->|TCP 5432 Pooler| PgPrimary[(PostgreSQL 16 Primary NVMe)]
    PgPrimary -.->|Streaming Replication| PgReplica[(PostgreSQL Replica Read-Only)]
    
    ApiGateway -->|TCP 6379| RedisQueue[(Redis 7 BullMQ + Cache)]
    ApiGateway -->|Media S3 API| StorageMinIO[(MinIO S3 Encrypted Backups)]
    
    CreatorOBS[Creator Studio / OBS WHIP] -->|WHIP/RTMP| SfuMedia[webrtc-sfu-prod-01 (AX52 Dedicated 1Gbps)]
    SfuMedia -->|WebRTC Sub-350ms| Internet
```

---

### 2. ESPECIFICACIÓN DE CAPAS ARQUITECTÓNICAS

1. **Capa Edge & Seguridad Perimetral:** Cloudflare Anycast CDN con mitigación DDoS L3/L4/L7, certificados TLS 1.3 gestionados con HSTS estricto y cabeceras de seguridad CSP, X-Frame-Options y CORS restrictivo.
2. **Capa de Cómputo API & Backend:** Nodo Hetzner CPX41 (8 vCPU AMD, 16 GB RAM) ejecutando clúster Node.js con aislamiento de memoria heap y supervisión continua mediante Systemd y health check dinámico (`/health`).
3. **Capa de Transmisión de Medios:** Nodo Hetzner AX52 dedicado (AMD Ryzen 7, 64 GB RAM, 1 Gbps no medido) dedicado exclusivamente a SFU WebRTC y servidor relay coturn con secreto HMAC dinámico.
4. **Capa de Persistencia y Caché:** Clúster PostgreSQL 16 con transacciones de doble entrada y bloqueos `FOR UPDATE` en billeteras, más Redis 7 para colas BullMQ, rate limiting y sesiones volátiles.
5. **Capa de Almacenamiento & Respaldos:** Bucket S3 con cifrado del lado del servidor SSE-S3 para almacenamiento inmutable de auditoría USC 2257 y snapshots de base de datos.
