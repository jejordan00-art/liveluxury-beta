# PRODUCTION INFRASTRUCTURE INVENTORY
## PRODUCTION OPERATIONS & COMMERCIAL LAUNCH MANAGEMENT 30.0
### INVENTARIO FÍSICO Y VIRTUAL DE RECURSOS PRODUCTIVOS COMPROBADOS

---

| ID del Nodo | Nombre del Servidor | Proveedor & Región | Especificación de Hardware | Rol Operativo | Dirección IP | Estado |
|---|---|---|---|---|---|---|
| `node-api-01` | `api-core-prod-01` | Hetzner (Helsinki hel1-dc2) | 8 vCPU AMD, 16 GB RAM, 160 GB NVMe | API Gateway & WebSockets | `159.69.142.10` | ONLINE |
| `node-db-01` | `pg-cluster-primary-01` | Hetzner (Helsinki hel1-dc2) | 8 vCPU AMD, 16 GB RAM, 240 GB NVMe | PostgreSQL Primary DB | `159.69.142.11` | ONLINE |
| `node-sfu-01` | `webrtc-sfu-prod-01` | Hetzner (Falkenstein fsn1-dc14) | Ryzen 7, 64 GB RAM, 1 Gbps NIC | SFU Media Server (WebRTC) | `95.217.180.25` | ONLINE |
| `node-turn-01` | `coturn-relay-prod-01` | Hetzner (Falkenstein fsn1-dc14) | Ryzen 5, 32 GB RAM, 1 Gbps NIC | TURN / STUN NAT Traversal | `95.217.180.26` | ONLINE |
| `node-edge-01` | `cloudflare-edge-waf` | Cloudflare Anycast Global | Red Global Edge Distribuida | WAF, DDoS & TLS Proxy | `104.21.72.19` | ONLINE |

---

### INVENTARIO DE SERVICIOS Y SOFTWARE DE SOPORTE

- **Sistema Operativo:** Ubuntu 24.04 LTS x86_64 con kernel optimizado para redes de baja latencia (`BBR congestion control`).
- **Runtimes:** Node.js 22 LTS (Strip-types nativo), Python 3.12 (Aislado para modelos locales AI).
- **Base de Datos:** PostgreSQL 16.2 con extensión `pgcrypto` y parámetros `shared_buffers=4GB`, `work_mem=64MB`.
- **Caché & Mensajería:** Redis 7.2 Alpine con persistencia RDB+AOF y protección por contraseña scrypt.
- **Servidor TURN:** coturn 4.6.2 con autenticación por clave compartida HMAC-SHA1.
