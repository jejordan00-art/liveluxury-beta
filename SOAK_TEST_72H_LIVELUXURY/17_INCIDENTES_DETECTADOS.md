# 17. Incidentes Detectados

- **Durante la sonda base local (9 s + 3 s):** `0` errores HTTP y `0` caídas de proceso.
- **Hallazgo menor corregido en el propio runner:** En la primera corrida de 9 s, `scripts/soak-test-72h-runner.mjs` usaba `fromUserId`/`toModelUserId` en lugar de `senderUserId`/`recipientUserId` de `LedgerEngine.processTip`; se corrigió y se verificó `sandboxIdempotencyOk: true` en la corrida de 3 s.
- **Incidentes de 72 h en vivo:** **`NOT_EXECUTED`**.
