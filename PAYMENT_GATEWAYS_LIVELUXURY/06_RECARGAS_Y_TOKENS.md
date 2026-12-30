# 06 — Recargas y Compra de Tokens

1. `initiateRecharge` exige sesión autenticada (`401`) y mayoría de edad verificada (`403`).
2. Rechaza cualquier envío de tarjeta o CVV crudo (`400 CARD_DATA_NOT_ALLOWED_USE_HOSTED_TOKENIZATION`).
3. Calcula en backend el monto (`packageUsdCents`) y créditos (`creditsToGrant`), creando una intención `PENDING` idempotente (`idempotencyKey`).
4. Solo cuando `handleProviderWebhook` valida firma, `eventId`, orden temporal, importe y moneda (`422 AMOUNT_OR_CURRENCY_MISMATCH` si difiere), invoca `LedgerEngine.creditFaucet` atómicamente.
