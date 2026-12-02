# FASE 111 — SUBSCRIPTION ENTITLEMENTS & SANDBOX CHECKOUT (92.0)

- **Seguir ≠ Suscribirse**: `followCreator` solo habilita `FOLLOWERS`; `SUBSCRIBERS` exige `ACTIVE` entitlement con `expiresAt > now`.
- **Checkout Sandbox**: `subscribeSandbox` y `unlockPpvPost` validan edad 18+, confirmación explícita e idempotencia (`idempotencyKey`), repartiendo 80% neto creador / 20% plataforma sin dinero real (`realMoneyEnabled: false`).
- **Ciclo**: `PENDING`, `ACTIVE`, `CANCELED`, `EXPIRED`, `PAYMENT_FAILED`, `REFUNDED`, `SUSPENDED`.
