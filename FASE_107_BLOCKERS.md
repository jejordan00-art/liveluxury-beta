# FASE 107 — BLOCKERS & PRODUCTION GATES

- **Estado de Producción**: `NOT READY FOR PRODUCTION (BLOCKED)` (coherente con Fases 100–106).
- **Bloqueadores Externos / Gobernanza Activos**:
  1. `broadcast_enabled = false` y `broadcast_resolution_selection_enabled = false` (activación exclusiva `SUPER_ADMIN`, tope `1920x1080`).
  2. `realMoneyEnabled = false` (sin dinero real ni países habilitados sin aprobación).
  3. Proveedores externos KYC/KYB, pasarelas de pago reales y WebRTC/SFU productivo pendientes de credenciales y aprobación legal.
  4. `ffmpeg` no instalado en el host local.
