# FASE 22: Especificación de Pagos Reales Condicionales (Proveedores y Mercados Aprobados)

## 1. Objetivos del Módulo
- Diseñar la arquitectura de pagos reales condicionales mediante adaptadores desacoplados de pasarelas de pago.
- Establecer un **mecanismo de activación estrictamente condicional**:
  - Ningún pago con dinero real se procesa si el mercado territorial no está explícitamente aprobado por la asesoría legal.
  - Ningún proveedor de pagos opera si no cuenta con certificación y aprobación formal de cumplimiento (`APPROVED`).
  - Interruptor de seguridad de emergencia (*Kill Switch*) operativo a nivel backend.
- Proveer soporte para entornos de pruebas (*Sandbox*) y verificación criptográfica de webhooks con HMAC-SHA256 para evitar fraudes, suplantaciones o ataques de repetición.
- Integrar la acreditación de saldo verificado con el motor contable de doble entrada (`LedgerEngine`).

## 2. Invariantes de Cumplimiento y Seguridad Financiera
- **Regla 7 Inviolable: Cero Dinero Real Sin Aprobación Legal**:
  - Por defecto, el sistema rechaza cualquier transacción real (`ENABLE_REAL_PAYMENTS = false`), permitiendo únicamente la simulación en Sandbox con proveedores pre-aprobados.
  - Cualquier intento de operar en un país no autorizado es bloqueado con error HTTP `403 MARKET_NOT_APPROVED`.
- **Verificación de Edad Obligatoria**:
  - Ningún usuario puede iniciar una intención de pago sin haber superado previamente la verificación estricta de mayoría de edad (`isAgeVerified = true`).
- **Verificación Criptográfica de Webhooks**:
  - Todo evento de confirmación de pago entrante debe contener una firma criptográfica HMAC-SHA256 válida calculada con el secreto del proveedor.
  - Prevención de repetición (*Replay Attacks*): se descartan webhooks con diferencias temporales mayores a 300 segundos (5 minutos) o identificadores de evento previamente procesados.
- **Idempotencia Estricta**:
  - Cada intención de compra requiere una clave de idempotencia única generada por el cliente. Peticiones repetidas con la misma clave devuelven la orden existente sin duplicar cobros.
- **Límites Operativos**:
  - Monto mínimo por recarga: equivalente a 50 créditos TEST.
  - Monto máximo por transacción: equivalente a 5.000 créditos TEST para mitigar riesgos de lavado de activos o fraude con tarjetas comprometidas.

## 3. Estados de la Intención de Pago
- `PENDING`: Intención creada, a la espera de confirmación o redirección a pasarela.
- `PROCESSING`: Pasarela reporta transacción en análisis antifraude.
- `SUCCEEDED`: Transacción aprobada, firma validada y créditos abonados al Ledger.
- `FAILED`: Transacción rechazada por el banco emisor o fondos insuficientes.
- `EXPIRED`: Tiempo límite de pago superado (15 minutos).
- `BLOCKED_SAFETY`: Transacción bloqueada por el circuito de seguridad o mercado no aprobado.

## 4. Criterios de Aceptación
- Motor `ConditionalPaymentsEngine` en NestJS con registro de proveedores y mercados aprobados.
- Verificación criptográfica HMAC-SHA256 de webhooks con detección de replay attacks.
- Interfaz de pasarela extensible (`PaymentGatewayAdapter`) con implementación Sandbox segura.
- Pruebas unitarias exhaustivas con 100% de éxito.
