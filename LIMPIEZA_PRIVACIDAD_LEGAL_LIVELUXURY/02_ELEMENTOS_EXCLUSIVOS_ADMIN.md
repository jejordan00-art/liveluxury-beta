# 02 — Elementos Exclusivos de Administradores (`ADMIN` / `SUPER_ADMIN`)

1. **Billetera TEST y Faucet gratuito** (`#admin-only-wallet-tools`, `#mobile-admin-faucet-btn`, `POST /api/wallet/faucet`, `POST /api/v1/ledger/faucet`).
2. **Simulación de checkout / Postback Segpay & CCBill** (`simulateHmacWebhook`, `simulateQuincenaDiscountPurchase`).
3. **Libro Mayor Inmutable y asientos contables internos** (`#admin-only-ledger-badge`, vista administrativa global de `handleGetTransactions` y `handleReversal`).
4. **Control de versiones legales** (`LegalAcceptanceService.bumpDocumentVersion`).

Todos estos controles fueron retirados de las vistas de usuarios normales (`VIEWER`, `MODEL`, `STUDIO`, `MODERATOR`) y protegidos tanto en UI (`syncAuthSessionUI`) como en backend (`403 FORBIDDEN_ROLE`).
