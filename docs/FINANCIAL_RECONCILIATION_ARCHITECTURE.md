# Arquitectura de Conciliación y Control Financiero 44.0

```mermaid
flowchart TD
    Provider[Evento Proveedor Sandbox] --> HMAC[Validación Firma HMAC-SHA256 + Idempotencia]
    HMAC -- Duplicado --> NoOp[Bloqueo Replay: 0 Tokens Dobles]
    HMAC -- Válido SETTLED --> Recon[Payment Reconciliation Engine]
    Recon --> Ledger[Immutable Token Ledger (Centavos Enteros USD)]
    Recon -- Diferencia --> Disc[Discrepancy Register + Alertas]
    Disc --> AI[AI Financial Audit Copilot 44.0 (Solo Nivel 1-3)]
    AI --> Dual[Propuesta Compensatoria + Aprobación Dual 4 Ojos]
```
