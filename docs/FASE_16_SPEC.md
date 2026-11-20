# FASE 16: Especificación de Administración, Soporte y Finanzas

## 1. Objetivos del Módulo
- Centralizar la gestión operativa de casos de soporte, disputas técnicas y financieras entre usuarios y la plataforma.
- Proveer un motor de conciliación contable periódica que certifique la consistencia global del Ledger de créditos TEST ($\sum \text{Emitidos} = \sum \text{Billeteras} + \sum \text{Comisiones}$).
- Mantener una bitácora inmutable de auditoría para todas las acciones administrativas y decisiones humanas de moderación.

## 2. Gestión de Casos de Soporte (Tickets & Disputas)
- **Categorías**:
  - `BILLING_DISPUTE`: Disputa de cobro por minuto en show privado o propina emitida por error.
  - `TECHNICAL_STREAM_ISSUE`: Reporte de cortes de video, problemas WebRTC o latencia excesiva.
  - `ACCOUNT_VERIFICATION`: Consultas o apelaciones sobre verificación KYC / edad.
  - `CONTENT_REPORT`: Quejas o solicitudes de revisión de conducta en salas o chat.
  - `GENERAL`: Consultas generales de uso de la plataforma.
- **Prioridades**: `LOW`, `MEDIUM`, `HIGH`, `URGENT`.
- **Estados**:
  - `OPEN`: Ticket creado por el usuario en espera de asignación.
  - `IN_REVIEW`: En análisis activo por un agente de soporte / moderador humano.
  - `RESOLVED`: Dictamen o solución emitida (con opción de compensación o reverso si aplica).
  - `CLOSED`: Caso archivado formalmente con acuerdo o conclusión definitiva.

## 3. Conciliación Financiera y Auditoría Global
- **Motor de Conciliación (`reconcileLedger`)**:
  - Ejecuta una auditoría matemática integral sobre todos los asientos contables en `LedgerEngine`:
    - Verifica que cada transacción cumpla $\sum \text{Débitos} = \sum \text{Créditos}$.
    - Verifica que la masa total de créditos TEST emitida mediante `TEST_FAUCET` sea exactamente igual a la suma de los saldos de todas las billeteras de usuarios más el saldo de ingresos por comisión (`platform:commission`).
    - Genera un reporte de conciliación con marca temporal, balance total, total de transacciones auditadas y estado (`BALANCED` vs `DISCREPANCY_DETECTED`).
- **Bitácora de Auditoría Administrativa**:
  - Registro inmutable de acciones críticas (suspensión de cuentas, aprobación/rechazo de disputas, emisión de reversos).

## 4. Seguridad y Control de Acceso (RBAC)
- Todas las funciones de revisión, resolución y conciliación exigen rol `ADMIN` (HTTP `403 FORBIDDEN` para otros roles).
- Los usuarios regulares (`VIEWER`, `MODEL`) solo pueden crear sus propios tickets y consultar el historial de sus casos.
