# 15. Riesgos y Bloqueadores Externos

| ID | Severidad | Descripción | Estado |
| --- | --- | --- | --- |
| `PROD-01` | CRITICAL | Infraestructura GCP en vivo (Cloud SQL PostgreSQL 16 y Redis 7 / Memorystore) sin aprovisionamiento ni validación productiva directa | `BLOCKED` |
| `PROD-02` | CRITICAL | Contratos comerciales, merchant IDs, webhooks y llaves productivas reales de CCBill / Segpay no contratados ni habilitados (`REAL_PAYMENTS_ENABLED=false`) | `BLOCKED` |
| `PROD-03` | HIGH | KYC productivo (Sumsub/Veriff con credenciales reales), SMTP transaccional productivo y SFU LiveKit/coturn productivo pendientes de activación externa | `BLOCKED` |
| `FIN-OPS-01` | MEDIUM | Conciliación bancaria automática y manejo fiscal/contracargos reales dependen de activación de pasarelas | `OPEN` |
