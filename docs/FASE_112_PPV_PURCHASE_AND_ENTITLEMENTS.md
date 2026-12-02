# FASE 112 — PPV PURCHASE & ENTITLEMENTS (93.0)

- Flujo: `ESPECTADOR 18+ -> ALBUM PPV -> PRECIO VERIFICADO -> CONFIRMACIÓN -> SANDBOX TOKENS -> IDEMPOTENCIA -> DERECHO DE ACCESO`.
- `refundPpvPurchase` revoca el desbloqueo inmediatamente (`signedDeliveryUrl: null`).
- `getPurchasedLibrary` bloquea lectura de compras ajenas (`403 FORBIDDEN_PURCHASE_LIBRARY`).
