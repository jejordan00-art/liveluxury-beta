# Motor de Conciliación de Pagos

- Compara Transacción Interna <-> Evento Verificado del Proveedor <-> Asiento del Ledger.
- Detecta pagos confirmados sin acreditación de tokens (`CONFIRMED_PAYMENT_MISSING_TOKENS`, Escenario 3), diferencias de importe/moneda y comisiones inconsistentes sin crear asientos monetarios automáticamente.
