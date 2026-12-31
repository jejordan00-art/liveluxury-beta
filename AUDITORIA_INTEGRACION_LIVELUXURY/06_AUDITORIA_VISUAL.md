# 06 — Auditoría de Integridad Visual y Paridad

- **Paridad binaria `platform_showcase.html === index.html`:** `True` (verificado por SHA-256).
- **Visibilidad por rol (`syncAuthSessionUI`):**
  - Usuarios normales (`VIEWER`, `MODEL`, `STUDIO`, `MODERATOR`): `#admin-only-wallet-tools`, `#admin-only-ledger-badge` y `#mobile-admin-faucet-btn` ocultos (`hidden`).
  - Administradores (`ADMIN`, `SUPER_ADMIN`): acceso habilitado cuando `isAdmin === true`, respaldado por validación backend `403`.
- **Funcionalidades comerciales legítimas conservadas:** Billetera de usuario (`Mi Billetera y Créditos`), `Historial de Mis Movimientos`, `Privacidad de Rango VIP`, flujo `Quiero ser modelo`, soporte y navegación legal pública.
