# REPORTE DE INFRAESTRUCTURA CLOUD, SERVIDORES Y MODELADO FINOPS
## FASE 47 — ENTERPRISE LAUNCH READINESS 28.0
### EVALUACIÓN DE CAPACIDAD DE SERVIDORES, DOCKER, CLÚSTERES Y PLANES DE COSTOS

---

### 1. ARQUITECTURA DE INFRAESTRUCTURA DE REFERENCIA

La plataforma está diseñada como un monorepo modular desacoplable, permitiendo tanto ejecución unificada en un solo servidor como distribución en clúster multirregión:

```
[ Clientes Web / PWA / Móvil ]
            │
            ▼
[ Cloudflare / Bunny.net WAF & DDoS Shield ] (Clasificación RTA 18+)
            │
            ▼
   [ Nginx / Traefik Reverse Proxy ] (SSL Termination Let's Encrypt)
            │
   ┌────────┴────────────────────────┬────────────────────────┐
   ▼                                 ▼                        ▼
[ LiveLuxury API Node.js ]   [ WebRTC MediaMTX SFU ]   [ Python AI Microservice ]
   │ (Puerto 3000)                   │ (Puertos 8554, 8889)   │ (Puerto 8000)
   ▼                                 ▼                        │
[ PostgreSQL 15+ ACID ]     [ Redis Cache & Queues ] ────────┘
   │ (Puerto 5432)                   │ (Puerto 6379)
   ▼                                 ▼
[ Backups Diarios S3/Wasabi ]  [ CDN Bunny.net Video Egress ]
```

---

### 2. PLANES DE PROVISIÓN CLOUD & MODELADO FINOPS

Se detallan tres escenarios de costos reales con proveedores compatibles con contenido para adultos (LeaseWeb, Hetzner, Bunny.net, Wasabi):

#### Plan A: Despliegue Piloto / Beta Cerrada Controlada
- **Capacidad**: Hasta 25 modelos en vivo simultáneas, 500 espectadores concurrentes.
- **Servidores**:
  - 1x Servidor Dedicado Hetzner AX52 (AMD Ryzen 7 7700, 64 GB DDR5, 2x 1TB NVMe): **$75 USD/mes**.
  - PostgreSQL gestionado + Redis: incluido en servidor.
  - Almacenamiento multimedia Wasabi S3 (1 TB): **$6 USD/mes**.
  - Tráfico CDN Egress (10 TB/mes en Bunny.net a $0.005/GB): **$50 USD/mes**.
  - Dominio, DNS y certificados SSL: **$15 USD/mes**.
  - Buffer de imprevistos y licencias: **$124 USD/mes**.
- **Costo Total Plan A**: **~$270 - $340 USD / mes**.

#### Plan B: Lanzamiento Comercial & Escala Media (Recomendado)
- **Capacidad**: Hasta 150 modelos en vivo simultáneas, 5,000 espectadores concurrentes.
- **Servidores**:
  - 1x Servidor Web & API Node.js (32 Cores, 128 GB RAM, NVMe): **$220 USD/mes**.
  - 2x Servidores de Streaming WebRTC SFU MediaMTX (GPU Nvidia T4 o RTX 4000 para ABR): **$580 USD/mes**.
  - 1x Clúster PostgreSQL Replicado (Primario + Réplica Read-Only): **$180 USD/mes**.
  - Tráfico CDN Egress Bunny.net (60 TB/mes): **$300 USD/mes**.
  - Almacenamiento multimedia y copias de seguridad en caliente: **$70 USD/mes**.
  - Herramientas de observabilidad (Prometheus + Grafana + Loki): **$100 USD/mes**.
- **Costo Total Plan B**: **~$1,450 USD / mes**.

#### Plan C: Escala Empresarial Masiva
- **Capacidad**: Hasta 500 modelos en vivo simultáneas, 25,000 espectadores concurrentes.
- **Servidores**: Clúster Kubernetes multirregión (Bogotá, Miami, Frankfurt) con conmutación por geolatencia.
- **Costo Total Plan C**: **~$4,170 - $5,800 USD / mes**.

---

### 3. REQUISITOS TÉCNICOS OBLIGATORIOS PARA EL SERVIDOR PRODUCTIVO

1. **Sistema Operativo**: Ubuntu Server 22.04 LTS o Debian 12 (64-bit).
2. **Puertos Abiertos en Firewall**:
   - `80/TCP`, `443/TCP`: Tráfico HTTPS y WebSockets seguros (`wss://`).
   - `1935/TCP`: Ingesta RTMP (OBS clásico).
   - `8554/TCP`: Ingesta RTSP / WHIP.
   - `8889/TCP`: WebRTC Signaling.
   - `50000-55000/UDP`: Rango de puertos WebRTC RTP/RTCP para flujo de medios.
3. **Límites del Kernel Linux (`/etc/security/limits.conf`)**:
   - `nofile` (descriptores de archivo abiertos): mínimo `65535` (evita caídas por saturación de WebSockets).
   - `net.core.somaxconn`: `4096` (cola de conexiones TCP pendientes).

**Conclusión de Infraestructura**: La arquitectura es ligera, modular y lista para ser empaquetada en contenedores Docker estándar (`docker-compose.yml` provisto en el repositorio).
