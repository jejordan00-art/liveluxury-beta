# FASE 18 — ULTIMATE COMMERCIAL LAUNCH & DEPLOYMENT

## 1. Resumen Ejecutivo de Lanzamiento Comercial

Este documento establece el marco operativo y técnico para la transición de **LiveLuxury Colombia** desde una plataforma en fase de auditoría técnica hacia una operación comercial formal en **Etapa C (Beta Cerrada Controlada)**, preparando la infraestructura, dominios, pasarelas de pago de alto riesgo (CCBill y Segpay en modo Sandbox seguro), incorporación de modelos y estudios, y matriz de proveedores autorizados para contenido adulto.

---

## 2. Matriz de Proveedores Especializados (Contenido Adulto Autorizado)

| Servicio | Proveedor Seleccionado | Compatibilidad Adulta | Jurisdicción / Moneda | Costo Mensual Estimado | Requisitos Contractuales | Estado Aprobación | Alternativa Evaluada |
|---|---|---|---|---|---|---|---|
| **Hosting VPS / Cloud** | Hetzner Cloud (Alemania) / OVHcloud | ✅ Totalmente compatible con TOS de streaming adulto | Alemania / Francia (EUR/USD) | $80 - $240 USD | Verificación KYC corporativa, factura | 🟢 Seleccionado para Staging/Beta | DigitalOcean / Linode |
| **Servidores Dedicados** | LeaseWeb (Países Bajos) | ✅ Especialista en alto tráfico adulto | Países Bajos (EUR/USD) | $320 - $750 USD | Contrato comercial, depósito de garantía | 🟡 Reservado para Etapa E (Producción pública) | PhoenixNAP |
| **CDN & Protección DDoS** | Bunny.net (Bunny Stream & CDN) | ✅ Admite contenido adulto legal verificado | Eslovenia / Global (USD) | $0.005 / GB (~$60 USD) | Cumplimiento RTA y KYC de creadores | 🟢 Preconfigurado | CDN77 |
| **Streaming SFU / Live** | MediaMTX / LiveKit Cloud Dedicado | ✅ Auto-hospedado en VPS propio | Local / Self-hosted | Incluido en VPS ($0 costo software) | Despliegue Docker WebRTC/WHIP | 🟢 100% Operativo | Ant Media Server |
| **Pasarelas de Pago** | **CCBill** | ✅ Líder mundial en transmisiones adultas en vivo | EE.UU. (USD, EUR, COP) | 10.8% - 14.5% + $0.50 por tx | Incorporación de empresa, cuenta bancaria, USC 2257 | 🟡 Integrado en Sandbox • Pendiente firma | Epoch / Verotel |
| **Pasarelas de Pago** | **Segpay** | ✅ Especialista en entretenimiento adulto y suscripciones | EE.UU. / UE (USD, EUR) | 11.2% - 13.9% + $0.40 por tx | Lista de verificación de compliance adulto, URL de prueba | 🟡 Integrado en Sandbox • Pendiente firma | CCBill |
| **Verificación de Identidad** | Veriff / Sumsub | ✅ Verificación biométrica 18+ y liveness | Global (USD) | $1.20 - $1.85 por verificación | Contrato corporativo, API Keys | 🟢 Adaptadores firmados en backend | Onfido |
| **Base de Datos** | PostgreSQL 16 Administrado + Redis | ✅ Auto-hospedado o administrado | Local / VPS | Incluido en VPS ($40 USD) | Backups automáticos cifrados diarios | 🟢 Esquema ACID con Ledger | Supabase Self-hosted |

---

## 3. Estimación FinOps en Tres Escenarios Reales

| Concepto | Escenario A: Lanzamiento Inicial (Beta Cerrada) | Escenario B: Crecimiento Orgánico (50 Modelos / 1k viewers) | Escenario C: Escala Empresarial (200 Modelos / 10k viewers) |
|---|---|---|---|
| **Infraestructura (VPS / Docker)** | $80 USD | $320 USD | $950 USD |
| **Tráfico de Video & Ancho de Banda** | $45 USD | $280 USD | $1,650 USD |
| **Transcodificación ABR (WebRTC/HLS)** | $30 USD | $150 USD | $600 USD |
| **Base de Datos & Almacenamiento PPV** | $40 USD | $120 USD | $350 USD |
| **Verificación de Identidad (KYC)** | $60 USD (~40 modelos) | $200 USD | $500 USD |
| **Costos de Tokens IA (Multiagente)** | $15 USD | $45 USD | $120 USD |
| **TOTAL MENSUAL ESTIMADO** | **$270 USD / mes** | **$1,115 USD / mes** | **$4,170 USD / mes** |

---

## 4. Estructura de Dominio y DNS Empresarial

```
live-luxury.co (o liveluxury.com.co)
├── www.live-luxury.co        -> Catálogo público de modelos y salas WebRTC (Age Gate 18+)
├── studio.live-luxury.co     -> Creator Studio para modelos y administración de estudios
├── api.live-luxury.co        -> API REST segura y WebSockets (MediaMTX / Node.js)
├── cdn.live-luxury.co        -> Distribución de assets estáticos y segmentos HLS
└── status.live-luxury.co     -> Monitor SRE público de disponibilidad y SLA
```

- **Políticas de Seguridad DNS:** Registros `SPF`, `DKIM` y `DMARC` (`v=DMARC1; p=reject;`), DNSSEC habilitado y Cloudflare proxy en modo Full Strict SSL.

---

## 5. Proceso de Incorporación Controlada (Beta Cerrada - Etapa C)

1. **Generación de Código de Invitación:** Emitido por administradores autorizados con cupo máximo y fecha de expiración (ej. `INV-BETA-COL-2026`).
2. **Verificación Previa Obligatoria:** Verificación biométrica de mayoría de edad (18+ con liveness >= 0.85) antes de habilitar cámara o recargas de tokens.
3. **Pagos en Modo Sandbox:** Todas las recargas de tokens operan en ambiente de prueba simulando transacciones CCBill/Segpay sin cobro real a tarjetas de crédito.
4. **Monitoreo HITL Continuo:** Supervisión humana activa 24/7 de salas y conciliación inmutable del Ledger contable.
