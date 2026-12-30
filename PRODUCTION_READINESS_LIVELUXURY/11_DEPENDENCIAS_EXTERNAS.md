# 11 — Dependencias Externas para Lanzamiento Comercial

| Código | Dependencia Externa | Propósito | Estado | Requisitos Previos |
|---|---|---|---|---|
| PROD-01 | Pasarela de pagos adult-friendly | Cobros, tokens reales, suscripciones y payouts | Pendiente de contratación | Cuenta mercantil aprobada, webhooks HMAC, conciliación |
| PROD-02 | Infraestructura WebRTC SFU + TURN | Streaming 1080p multiusuario sin pérdida de NAT | Pendiente de provisión | VM/GKE dedicada, coturn TLS, límites de bitrate |
| PROD-03 | Proveedor KYC/KYB + Edad 18+ | Verificación documental y biométrica legal | Pendiente de contratación | Contrato proveedor, custodia legal, webhooks firmados |
| INFRA-DB | Cloud SQL (PostgreSQL 16) + Memorystore (Redis) | Persistencia durable y sesiones/rate-limit distribuidos | Pendiente de provisión | VPC privada GCP, Secret Manager, PITR |
| INFRA-SMTP | Proveedor SMTP transaccional + DNS | Entrega de correos de cuenta, seguridad y alertas | Pendiente de provisión | Dominio con SPF/DKIM/DMARC y API key en Secret Manager |
| INFRA-GCP | Validación en vivo de GCP Cloud Run + IAM + WAF | Mínimo privilegio, Cloud Armor y observabilidad | Pendiente de acceso GCP | Auditoría directa en proyecto GCP |
