# Flujo de Retirada de Consentimiento (Escenario 6)

- `withdrawConsentAndPropagate()` cambia estado a `RETIRADO`, registra marca `withdrawnAtUtc` y dispara restricción inmediata en activos y sesiones vinculadas.
