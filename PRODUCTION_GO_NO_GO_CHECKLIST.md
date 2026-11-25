# Checklist Oficial GO / NO-GO de Producción

- [x] Cero defectos P0/P1 abiertos en código fuente (1,290+ tests pasando).
- [x] Compuertas 18+, KYC, multi-tenant, HITL y anti-bypass verificadas en backend.
- [x] Pagos reales bloqueados (`HARD_LOCKED 403`, Regla 7).
- [ ] **BLOQUEADOR P0 (`BLK-EXT-001`):** Contratos comerciales con pasarelas compatibles con adultos (CCBill/Segpay/Paxum/Cosmo).
- [ ] **BLOQUEADOR P0 (`BLK-LEG-002`):** Dictámenes jurídicos y fiscales firmados por país objetivo.
- [ ] **BLOQUEADOR P1 (`BLK-INF-003`):** Clúster productivo dedicado (DB, Redis, SFU/TURN, CDN firmada, KMS).
- [ ] **BLOQUEADOR P1 (`BLK-KYC-004`):** Contrato y credenciales productivas de proveedor KYC/AVS.
- [ ] **BLOQUEADOR P1 (`BLK-OPS-005`):** Personal humano 24/7 contratado para Trust & Safety y Soporte.
- [ ] **FIRMA EJECUTIVA HUMANA:** Pendiente (`aiCanApproveProductionLaunch: false`).
