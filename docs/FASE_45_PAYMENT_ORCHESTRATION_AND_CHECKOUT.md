# FASE 45 — PAYMENT ORCHESTRATION & CHECKOUT ENGINE
## ORQUESTACIÓN DE PASARELAS, INTENCIONES DE PAGO, CHECKOUT SEGURO, WEBHOOK GATEWAY Y CONCILIACIÓN AUTOMÁTICA

### 1. Orquestación y Enrutamiento Inteligente
El `PaymentProviderOrchestrator` selecciona el proveedor de cobro óptimo según:
- **País de emisión de la tarjeta** (US, Colombia, Reino Unido, Unión Europea, Resto del Mundo).
- **Moneda de pago solicitada** (USD, COP, EUR).
- **Tipo de producto** (Recarga única de tokens vs Membresía mensual recurrente).
- **Estado de salud y latencia del procesador** (uptime verificado en observabilidad).
- **Costos y comisiones contractuales de pasarela**.

> [!IMPORTANT]
> **Regla Anti-Cascada Ilegal**: La plataforma jamás reintentará pagos rechazados por sospecha de fraude en múltiples procesadores para eludir bloqueos bancarios. La retransmisión solo se admite ante caídas técnicas transitorias del endpoint del proveedor (error 503/504).

### 2. Ciclo de Vida de la Intención de Pago (Payment Intent Lifecycle)
Cada orden de compra se formaliza en una entidad inmutable con estados trazables:

```
[ CREADO ] 
    |
    v
[ REQUIERE_ACCION ] (Redirección 3D Secure / Captura de token)
    |
    v
[ PENDIENTE ] (Esperando confirmación asíncrona del procesador)
    |
    +------> [ AUTORIZADO ] (Fondos reservados en emisor)
    |            |
    |            v
    |        [ CONFIRMADO ] ------> [ ACREDITACION EN LEDGER ] (Idempotencia)
    |
    +------> [ FALLIDO / CANCELADO ]
    |
    +------> [ REEMBOLSADO ] (Devolución total o parcial)
    |
    +------> [ DISPUTADO ] (Notificación de contracargo bancario)
```

### 3. Payment Webhook Gateway & Integridad Criptográfica
- **Autenticación HMAC-SHA256**: Cada webhook entrante se valida contra el secreto criptográfico registrado para el procesador.
- **Tolerancia de Reloj (< 300 segundos)**: Si el timestamp del encabezado difiere en más de 5 minutos respecto a la hora del servidor NTP, el webhook se descarta como posible ataque de repetición.
- **Idempotencia Estricta**: Cada `eventId` del proveedor se almacena en memoria/Redis antes de acreditar saldo. Notificaciones duplicadas se responden con HTTP 200 pero no ejecutan una segunda acreditación en el Ledger.

### 4. Motor de Conciliación Automatizada (Automated Reconciliation)
El motor de conciliación compara diariamente:
1. Las transacciones registradas en el **Ledger Interno**.
2. Los eventos procesados por el **Webhook Gateway**.
3. El archivo de liquidación oficial (Settlement File / Batch Report) descargado del procesador de pagos.

Cualquier discrepancia (diferencia de importe, tarifa no deducida, estado inconsistente) genera automáticamente una alerta de investigación en el `Reconciliation Dispute Workspace` con estado `DISCREPANCY_DETECTED`.
