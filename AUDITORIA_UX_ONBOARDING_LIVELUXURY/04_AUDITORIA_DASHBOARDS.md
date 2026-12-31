# 04 — Auditoría de Dashboards por Rol

- **Separación estricta:** `syncAuthSessionUI(user)` oculta `#platform-tool-container`, `#header-studio-btn`, `#mobile-nav-studio`, `#mobile-nav-agency`, `#mobile-nav-moderation`, `#mobile-drawer-internal-links`, `#admin-only-wallet-tools`, `#admin-only-ledger-badge` y `#mobile-admin-faucet-btn` según el rol autenticado.
- **Limpieza de elementos ficticios/TEST:** Retirados de vistas públicas de usuario normal (`VIEWER`, `MODEL`, `STUDIO`, `MODERATOR`).
- **Estados vacíos y ayuda:** Las vistas de billetera, soporte y moderación cuentan con mensajes claros de estado inicial y enlaces al Centro de Ayuda.
