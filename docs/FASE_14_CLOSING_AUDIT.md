# Auditoría y Cierre de FASE 14: Ledger y Billetera TEST (Contabilidad de Doble Entrada)

## 1. Auditoría de Integridad Contable y Seguridad Financiera Simulada
- **Invariante Matemático de Partida Doble**:
  - En toda transacción procesada por `LedgerEngine` (`TEST_FAUCET`, `TIP`, `REVERSAL`), la suma de débitos es estrictamente igual a la suma de créditos ($\sum \text{Débitos} = \sum \text{Créditos}$). Si una transacción presenta descuadre, se rechaza y detiene el flujo antes del asentamiento.
- **Protección Estricta contra Sobregiros**:
  - Los intentos de transferencia de propinas superiores al saldo disponible son bloqueados inmediatamente con código HTTP `402 INSUFFICIENT_FUNDS`, impidiendo saldos negativos en cualquier cuenta de billetera (`balance >= 0`).
- **Reparto Determinista de Ingresos**:
  - Toda propina en sala se reparte de forma verificable: 80% neto para el creador titular y 20% para la cuenta de ingresos de la plataforma (`platform:commission`), reflejado en asientos contables individuales.
- **Idempotencia Transaccional Mandatoria**:
  - Toda mutación de saldo exige una clave de idempotencia (`idempotencyKey`). Las peticiones repetidas con la misma clave devuelven el resultado previamente computado sin duplicar débitos ni créditos.
- **Inmutabilidad y Reversos Compensatorios Auditados**:
  - Los asientos contables son estrictamente inmutables (no se borran ni modifican). Los ajustes o disputas resueltas generan una transacción `REVERSAL` con asientos invertidos (`DEBIT` $\leftrightarrow$ `CREDIT`), restringida exclusivamente a usuarios con rol `ADMIN` (HTTP `403 FORBIDDEN` para espectadores o modelos).
- **Invariante de Moneda Simulada (Regla 7 y 11)**:
  - 100% créditos TEST. No existe interacción con dinero fiduciario ni pasarelas de pago reales.

## 2. Auditoría de Accesibilidad (WCAG 2.2 AA)
- Componente de resumen de saldo con `role="status"` y `aria-live="polite"` para anuncio inmediato a lectores de pantalla.
- Tablas de transacciones accesibles con encabezados semánticos (`scope="col"`), contenedor de región etiquetado (`role="region"`) y estados de transacción (`POSTED`, `REVERSED`).

## 3. Evidencia de Pruebas Automatizadas
- Comando: `node --test src/core/*.test.ts apps/**/*.test.ts packages/**/*.test.ts`
- Total acumulado: **225 pruebas pasadas sin errores** (14 pruebas específicas de ledger y billetera en 14.A, 14.B y 14.C).
- Fase 14 cerrada formalmente con evidencia técnica, contable y de seguridad.
