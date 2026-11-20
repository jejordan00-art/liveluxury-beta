# FASE 14: Especificación de Ledger y Billetera TEST (Contabilidad de Doble Entrada)

## 1. Objetivos del Módulo
- Implementar un sistema contable inmutable de partida doble (Double-Entry Bookkeeping) para la gestión segura de créditos simulados (TEST credits).
- Garantizar consistencia matemática absoluta ($\sum Débitos = \sum Créditos$) en cada operación financiera simulada.
- Prevenir sobregiros, carreras de datos y dobles cargos mediante claves de idempotencia y validación previa de saldos.
- Soportar propinas, cobros por minuto y reversos compensatorios con bitácora de auditoría inmutable.

## 2. Invariantes y Reglas del Negocio
- **100% Créditos TEST (Regla 7 y 11)**: Ninguna transacción involucra dinero real, pasarelas de pago externas ni divisas fiduciarias antes de la Fase 22.
- **Invariante de Balance No Negativo**: Ninguna billetera de espectador o modelo puede quedar con saldo inferior a cero (`balance >= 0`).
- **Principio de Doble Entrada**: Cada transacción genera como mínimo dos entradas contables que suman exactamente cero (Débito + Crédito).
- **Inmutabilidad y Reversos**: Las transacciones asentadas no se editan ni eliminan. Toda rectificación o ajuste debe realizarse mediante una transacción de reverso (`REVERSAL`) explícita vinculada al identificador original.
- **Idempotencia Transaccional**: Toda petición de cargo o transferencia requiere un `idempotencyKey`. Si la clave ya fue procesada, se retorna el resultado existente sin duplicar el movimiento.

## 3. Tipos de Cuentas y Operaciones
- **Cuentas**:
  - `WALLET:<userId>`: Cuenta de saldo disponible para espectadores y creadores.
  - `PLATFORM:COMMISSION`: Cuenta de ingresos por comisión de la plataforma (ej. 20%).
  - `SYSTEM:FAUCET`: Cuenta de emisión controlada de créditos TEST para pruebas.
  - `SYSTEM:ESCROW`: Cuenta puente de retención temporal durante sesiones privadas.
- **Operaciones**:
  - `TEST_FAUCET`: Acreditación controlada de saldo para pruebas de usuario.
  - `TIP`: Transferencia directa de espectador a modelo con división automática de comisión (80% modelo / 20% plataforma).
  - `PRIVATE_MINUTE`: Liquidación de un minuto de sesión privada.
  - `REVERSAL`: Reverso total o parcial ordenado por administración tras revisión de incidencia.

## 4. Criterios de Aceptación
- Motor puro con cálculo determinista y auditoría sin mutación destructiva.
- Suite de pruebas unitarias cubriendo balance cero, protección contra sobregiro, idempotencia y reverso contable.
