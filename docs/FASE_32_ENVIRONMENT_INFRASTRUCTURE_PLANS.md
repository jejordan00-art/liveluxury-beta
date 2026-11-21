# Fase 32 — Planes de Infraestructura, Entornos y Despliegue Cloud
## LiveLuxury Colombia — Production Launch & Operations 13.0

### 1. Separación Estricta de Entornos (Environments)

| Parámetro | Entorno DESARROLLO | Entorno STAGING | Entorno PRODUCCIÓN |
|---|---|---|---|
| **Propósito** | Programación activa, pruebas unitarias y mocks. | Homologación integral E2E con datos sintéticos. | Operación comercial real con usuarios y modelos. |
| **Dominio / Base URL** | `http://localhost:3000` | `https://staging.liveluxury.co` | `https://liveluxury.co` / `https://api.liveluxury.co` |
| **Bases de Datos** | PostgreSQL local / SQLite en memoria. | RDS / Contenedor PostgreSQL 16 aislado con seed. | Clúster PostgreSQL 16 HA con réplica de lectura. |
| **Pasarelas de Pago** | Stubs locales en memoria. | Sandbox Segpay / CCBill (Tarjetas de test). | Adquirencia mercantil adulta real aprobada (Regla 7). |
| **KYC / Biometría** | Simulador de vivacidad y estructura. | Sandbox Sumsub / Veriff (Documentos sintéticos). | Conector SaaS de producción con cifrado en reposo. |
| **Streaming SFU** | Loopback WebRTC / Emulador SMPTE. | SFU Dedicado Staging (MediaMTX / WHIP test). | Red Multi-Edge Anycast SFU (Bogotá + Miami). |
| **Manejo de Secretos** | `.env.local` sin secretos críticos. | AWS Secrets Manager / Vault Staging. | Cloud KMS / Hardware Security Module (HSM). |
| **Backups** | No requeridos (código en Git). | Snapshots diarios retenidos por 7 días. | Backups continuos WAL + snapshot diario encriptado (RPO=0s, RTO<15m). |

> [!IMPORTANT]
> **Aislamiento de Datos Personales (PII) y Fondos:** Queda estrictamente prohibido transferir identidades, documentos o cuentas reales de producción a los entornos de staging o desarrollo. Ninguna prueba financiera en staging utilizará credenciales bancarias o adquirentes reales.

---

### 2. Dimensionamiento y Comparativa de Proveedores de Infraestructura Adult-Friendly

La industria de streaming para adultos requiere proveedores con políticas explícitas de aceptación de contenido legal entre adultos consensuados (+18).

| Proveedor | Servicios Evaluados | Política Adult Content | Latencia BOG (COT) | Costo Ancho de Banda | Cumplimiento & Privacidad |
|---|---|---|---|---|---|
| **LeaseWeb** | Servidores Dedicados & Cloud | **100% Autorizado** (High-Risk friendly) | ~48ms (Miami/Bogotá) | 100TB incluidos por servidor | ISO 27001, PCI-DSS Nivel 1. |
| **Hetzner Online** | VPS Cloud & Dedicados | **Permitido** (conforme a leyes alemanas +18) | ~110ms (Falkenstein) | 20TB incluidos, €1/TB extra | GDPR estricto, alta rentabilidad. |
| **OVHcloud** | Servidores Dedicados Bare Metal | **Autorizado** (con verificación de edad) | ~65ms (Virginia) | Tráfico no medido ilimitado | Protección anti-DDoS masiva (Vacine). |
| **Bunny.net** | CDN & Video Edge Storage | **Autorizado** (Adult Friendly CDN) | **12ms (PoP Bogotá)** | $0.01 / GB para LATAM | Transcodificación de microsegmentos HLS. |

---

### 3. Tres Propuestas de Arquitectura y Costos Reales

#### PLAN A — BETA CERRADA (Fase Actual)
- **Capacidad:** 10 a 20 modelos transmitiendo simultáneamente, hasta 500 espectadores concurrentes.
- **Topología:**
  - 1x VPS Hetzner CPX41 (8 vCPU AMD, 16 GB RAM, 240 GB NVMe) para Backend Node.js + Microservicio Python AI.
  - 1x VPS Hetzner CCX23 (4 vCPU dedicados, 16 GB RAM) para SFU WebRTC (WHIP/WHEP).
  - PostgreSQL 16 local optimizado con conexión pooled (`pgbouncer`).
  - Bunny.net CDN para distribución estática y streaming secundario HLS.
- **Presupuesto Mensual Estimado:** **$280 - $390 USD/mes**.

#### PLAN B — LANZAMIENTO COMERCIAL INICIAL (Beta Abierta Colombia)
- **Capacidad:** 50 a 100 modelos activas, 2,000 a 5,000 espectadores concurrentes.
- **Topología:**
  - 2x Nodos Backend Node.js en clúster balanceado (Load Balancer HAProxy).
  - 2x Nodos WebRTC SFU en Miami (LeaseWeb) y Bogotá Edge para ingesta WHIP 1080p60.
  - Base de Datos PostgreSQL 16 Administrada en clúster primario + réplica.
  - Redis Sentinel para pub/sub de WebSockets y sesiones compartidas.
  - Bunny.net CDN Enterprise con certificado SSL dedicado y WAF.
- **Presupuesto Mensual Estimado:** **$1,250 - $1,750 USD/mes**.

#### PLAN C — ESCALA Y EXPANSIÓN INTERNACIONAL
- **Capacidad:** 300+ modelos en simultáneo, 15,000 a 30,000 espectadores concurrentes con baja latencia global.
- **Topología:**
  - Arquitectura Kubernetes (k8s) multi-zona con escalado horizontal automático (HPA).
  - Red Anycast de SFUs en 3 regiones (Bogotá, Miami, Frankfurt).
  - Multi-CDN con enrutamiento de latencia DNS dinámico.
  - Base de datos multi-AZ con failover automático en menos de 30 segundos.
- **Presupuesto Mensual Estimado:** **$4,800 - $6,900 USD/mes**.

---

### 4. Configuración de Dominio, DNS y Seguridad de Correo

- **Dominio Raíz:** `liveluxury.co`
- **Subdominios Operativos:**
  - `api.liveluxury.co` ➔ Balanceador de API REST y WebSockets.
  - `stream.liveluxury.co` ➔ Ingesta WHIP/WHEP y WebRTC SFU.
  - `cdn.liveluxury.co` ➔ Distribución multimedia protegida con marcas de agua.
  - `admin.liveluxury.co` ➔ Acceso restringido con mTLS y MFA para gobernanza.
- **Registros de Autenticación de Correo (Antifraude / No Suplantación):**
  - **SPF:** `v=spf1 include:_spf.liveluxury.co ~all`
  - **DKIM:** Clave RSA 2048-bit firmada `k=rsa; p=MIGfMA0GCS...` con selector `mail._domainkey`.
  - **DMARC:** `v=DMARC1; p=reject; rua=mailto:dmarc-reports@liveluxury.co; pct=100`
- **TLS/HTTPS:** Certificados ECDSA (P-256) emitidos automáticamente por Let's Encrypt con renovación cada 60 días y forzado de HSTS (`Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`).
