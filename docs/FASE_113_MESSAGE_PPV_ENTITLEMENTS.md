# FASE 113 — MESSAGE PPV ENTITLEMENTS (94.0)

- Flujo: `MODELO -> PPV MSG (PRECIO CANÓNICO) -> PREVIEW SIN signedMediaUrl -> COMPRA SANDBOX IDEMPOTENTE -> DESBLOQUEO`.
- Precio manipulado desde navegador es ignorado; el backend usa `msg.ppvPriceTokens`.
- Pago fallido (`402 PAYMENT_FAILED`) mantiene el mensaje bloqueado.
