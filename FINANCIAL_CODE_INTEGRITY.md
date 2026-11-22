# Financial Code Integrity & Ledger Invariants 32.0

- **Moneda Base:** Dólar Estadounidense (USD) estricto.
- **Tasa Faucet:** 1 Token = $0.05 USD.
- **Ecuación de Doble Partida:** `Total Emitido == Saldo Billeteras + Comisiones Plataforma`.
- **Candado de Seguridad (Regla 7):** Pasarelas reales de pago (`real_money_payments`) bloqueadas bajo `HARD_LOCKED: 403 Forbidden`.
