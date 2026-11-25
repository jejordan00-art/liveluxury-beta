# Máquina de Estados de Pago

Estados: `CREATED`, `PENDING`, `AUTHORIZED`, `CAPTURED`, `SETTLED`, `FAILED`, `CANCELED`, `REFUNDED`, `PARTIALLY_REFUNDED`, `DISPUTED`, `CHARGEBACK`, `UNKNOWN`.
- Solo `CAPTURED` o `SETTLED` habilitan acreditación de tokens (`NOT_SETTLED_NO_CREDIT` verificado en pruebas).
