# 16. Checklist Precomercial

- [x] `ENFORCE_STRICT_SESSION_AUTH=true` mantenido.
- [x] `PAYMENT_MODE=sandbox` y `REAL_PAYMENTS_ENABLED=false` mantenidos.
- [x] `BROADCAST_ENABLED=false` mantenido.
- [x] Precisión entera y conservación contable verificadas (`commercial-financial-audit.test.ts`).
- [x] Aislamiento RBAC/BOLA de 6 roles verificado en transacciones y conciliación.
- [x] Limpieza de textos `750 TEST` y `Probar Recarga Válida` en UI pública verificada.
- [ ] Aprovisionar y validar PostgreSQL 16 (Cloud SQL) y Redis 7 en vivo (`PROD-01`).
- [ ] Contratar y configurar credenciales productivas de CCBill/Segpay con webhooks reales (`PROD-02`).
- [ ] Activar KYC productivo, SMTP transaccional y streaming SFU productivo (`PROD-03`).
- [ ] Mantener bloqueada la comercialización real hasta cerrar todos los ítems pendientes.

**Veredicto final:** **NO LISTA PARA COMERCIALIZACIÓN REAL / APROBADA SOLO EN MODO SANDBOX.**
