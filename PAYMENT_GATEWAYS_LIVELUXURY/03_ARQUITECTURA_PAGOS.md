# 03 — Arquitectura de Pagos Desacoplada

```mermaid
flowchart LR
  U["Espectador (18+)"] -->|Solicita Recarga/Suscripción| API["CommercialPaymentOrchestrator"]
  API -->|Interfaz CommercialGatewayAdapter| AD["CCBillGatewayAdapter / SegpayGatewayAdapter"]
  API -->|Hosted Checkout URL (Sin PAN/CVV)| U
  U -->|Paga en entorno alojado| GW["CCBill / Segpay Sandbox"]
  GW -->|Webhook Firmado| API
  API -->|Verifica Firma + Monto + Moneda + Idempotencia| LED["LedgerEngine (Doble Entrada)"]
  LED -->|Persiste| PG["PostgreSQL 16 (wallets / ledger_transactions)"]
```

- **Regla Inviolable:** El frontend nunca recibe secretos del proveedor ni acredita saldo por sí mismo.
