# 01 — Auditoría de la Interfaz y Backend Previo

- **Rama de trabajo:** `feat/cleanup-privacy-legal-rbac` (desde `master` @ `cea3762`).
- **Hallazgos en Frontend (`platform_showcase.html` / `index.html`):**
  1. El footer móvil mostraba `1,250 TEST` y el botón `+ Recargar` (`quickFaucet(100)`) a cualquier usuario.
  2. `#view-wallet` exponía públicamente `Billetera TEST & Faucet Gratuito`, botones `+100 TEST` / `+500 TEST`, `Checkout Simulado en Sandbox (Segpay & CCBill)`, `Simular Postback Segpay HMAC-SHA256`, `Campaña Quincena Días 15 y 30` y la tabla `Libro Mayor Inmutable (Double-Entry Ledger)` con `system:faucet`.
  3. El footer legal mostraba avisos tipo toast (`showSystemChatNotice`) en lugar de secciones reales de Privacidad, Términos, Normas, Ayuda y Contacto.
- **Hallazgos en Backend (`ledger-controller.ts` / `main.ts`):**
  1. `handleFaucet()` no restringía por rol (`VIEWER`/`MODEL` podían invocarlo si tenían `isAgeVerified=true`).
  2. `main.ts` invocaba métodos inexistentes (`handleCreditFaucet`, `handleTransferTip`, `handleListTransactions`) y no tenía montado `/api/wallet/faucet` ni endpoints de aceptación legal.
