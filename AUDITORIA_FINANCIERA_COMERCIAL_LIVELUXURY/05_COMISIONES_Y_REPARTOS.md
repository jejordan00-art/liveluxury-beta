# 05. Comisiones y Repartos

- **Hallazgo FIN-03 (LOW / FIXED):** Reparto exacto 80/20 en `processTip` sin pérdida ni creación de tokens en montos impares.
- **Archivo afectado:** `apps/api/src/ledger/ledger-engine.ts`, `apps/api/src/ledger/commercial-financial-audit.test.ts`.
- **Evidencia:**
  - El cálculo entero usa `Math.floor((amount * commissionPercent) / 100)` para la comisión de plataforma y asigna el remanente exacto al modelo.
  - En propinas impares acumuladas (`7 + 13 + 1 = 21` créditos), el modelo recibe `18` créditos y `platform:commission` recibe `3` créditos (`18 + 3 = 21`), conservando la suma exacta.
- **Estado:** `FIXED` (verificado en pruebas sandbox).
