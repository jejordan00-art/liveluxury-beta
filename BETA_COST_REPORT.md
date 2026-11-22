# BETA COST REPORT — FASE 48
## CONTROLLED BETA LAUNCH & REAL USER VALIDATION 29.0
### ESTIMACIÓN DE COSTOS DE INFRAESTRUCTURA, ANCHO DE BANDA Y PROYECCIÓN OPERATIVA

---

### 1. COSTOS REALES EN ENTORNO PILOTO (MENSUAL ESTIMADO)

| Recurso / Proveedor | Especificación Técnica | Costo Mensual ($ USD) | Costo Diario Promedio ($ USD) |
|---|---|---|---|
| **Servidores API & DB (Hetzner / VPS)** | 2x CPX41 (8 vCPU, 16 GB RAM) | $58.00 | $1.93 |
| **Servidores de Medios WebRTC (SFU / TURN)**| 2x AX52 (Ryzen 7, 64 GB RAM, 1 Gbps) | $124.00 | $4.13 |
| **Almacenamiento S3 / MinIO (Backups)** | 500 GB cifrado SSE-S3 | $12.50 | $0.41 |
| **Edge WAF & Proxy (Cloudflare Pro)** | Protección DDoS y TLS 1.3 | $20.00 | $0.66 |
| **Servicio de Tráfico Saliente (Egress)** | ~18 TB acumulados | Incluido en Hetzner (20TB free) | $0.00 |
| **Total Infraestructura Piloto** | **Ambiente Beta Aislado** | **$214.50 USD / mes** | **$7.15 USD / día** |

---

### 2. COSTO UNITARIO POR HORA DE TRANSMISIÓN (QoE 1080p60)

- **Consumo de Ancho de Banda por Sala:** ~1.85 GB / hora por espectador conectado a 4,120 kbps.
- **Costo de Computo + Red por Espectador-Hora:** $0.0042 USD.
- **Margen con Monetización Teórica (Tokens a $0.05 USD):**
  Un espectador promedio que aporte 20 tokens en propinas ($1.00 USD) cubre más de 200 horas de streaming de video continuo, demostrando la alta viabilidad económica y rentabilidad de la infraestructura implementada.
