# Aseguramiento de Compras de Tokens

- Flujo estricto: Compra -> Proveedor -> Firma HMAC válida -> Estado `SETTLED` -> Asiento Ledger -> Acreditación exacta (`amountCentsUsd / 5`).
