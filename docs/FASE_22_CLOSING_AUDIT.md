# Auditoría y Cierre de FASE 22: Pagos Reales Condicionales (Proveedores y Mercados Aprobados)

## 1. Auditoría de Seguridad Financiera, Prevención de Fraude y Regla 7
- **Principio Inviolable de No Dinero Real Sin Aprobación Legal (Regla 7)**:
  - Se certifica el estricto cumplimiento de la política financiera: la arquitectura opera bajo un modelo condicional desacoplado (`ENABLE_REAL_PAYMENTS = false`), ejecutando transacciones exclusivamente en entorno Sandbox con simuladores aprobados.
  - Pasarelas en proceso de negociación o evaluación legal (como Wompi o ePayco) permanecen en estado `PENDING_APPROVAL`, y cualquier pasarela no certificada o internacional no autorizada se bloquea permanentemente (`REJECTED`), impidiendo de raíz la salida o entrada de fondos bancarios reales no supervisados.
- **Restricción Territorial y Salvaguarda Geográfica**:
  - Toda solicitud de pago originada desde países diferentes al mercado base autorizado (Colombia `CO`) es bloqueada inmediatamente a nivel de motor y controlador (HTTP `403 MARKET_NOT_APPROVED`).
- **Verificación de Edad y Control de Acceso RBAC**:
  - La verificación de mayoría de edad legal es obligatoria previa a la creación de cualquier orden (HTTP `403 AGE_VERIFICATION_REQUIRED`).
  - Las órdenes de compra e intenciones de pago son estrictamente privadas: cualquier intento de consulta por parte de terceros es rechazado (HTTP `403 ACCESS_DENIED`), autorizando únicamente al titular o al rol `ADMIN`.
- **Interruptor de Corte de Emergencia (*Kill Switch*)**:
  - Implementado a nivel de motor y expuesto administrativamente en `/api/admin/payments/kill-switch` con salvaguarda exclusiva de rol `ADMIN` (HTTP `403 ADMIN_ROLE_REQUIRED`). Al activarse, pausa al instante la creación de intenciones y el procesamiento de webhooks con código HTTP `503 CIRCUIT_BREAKER_ACTIVE`.
- **Límites Financieros e Idempotencia**:
  - Límites operativos estrictos: recargas restringidas a un rango de entre 50 y 5.000 créditos TEST equivalentes.
  - Deduplicación idempotente garantizada mediante claves de idempotencia obligatorias en cada orden.

## 2. Conciliación Criptográfica y Protección de Webhooks
- **Verificación Criptográfica HMAC-SHA256**:
  - Todo evento de confirmación de pago entrante es auditado criptográficamente calculando el digest HMAC-SHA256 sobre la cadena canónica del evento y comparándolo en tiempo constante (`crypto.timingSafeEqual`) contra el secreto del proveedor.
- **Prevención de Ataques de Repetición (*Replay Attacks*)**:
  - Ventana de frescura temporal estricta de 300 segundos (5 minutos): webhooks desfasados son rechazados de inmediato (`EXPIRED_WEBHOOK_TIMESTAMP`).
  - Registro inmutable de identificadores de evento (`eventId`): peticiones duplicadas son descartadas (`DUPLICATE_EVENT_ID`).
- **Acreditación Atómica en el Ledger**:
  - Al confirmarse un webhook con estado `APPROVED`, el sistema acredita automáticamente los créditos a la billetera del usuario en el motor de doble entrada (`LedgerEngine`), garantizando la preservación del balance general contable.

## 3. Auditoría de Accesibilidad (WCAG 2.2 AA)
- **Diálogo Modal de Checkout**:
  - Estructura modal accesible (`role="dialog"`, `aria-modal="true"`, `aria-labelledby="checkout-dialog-title"`).
  - Selector de pasarelas implementado como grupo de opciones semántico (`role="radiogroup"`, `role="radio"`, `aria-checked`), identificando claramente pasarelas pendientes de aprobación con `aria-disabled="true"` e insignias informativas.
  - Aviso de cumplimiento visible y auditado (`role="note"`) aclarando la naturaleza de créditos TEST simulados.
  - Botones de acción con etiquetas contextuales (`aria-label`).
- **Tarjeta de Estado de Orden**:
  - Contenedor semántico (`role="region"`, `aria-label="Estado de la orden de pago"`).
  - Insignia dinámica de estado con anuncio asistivo (`role="status"`, `aria-live="polite"`).
  - Contrastes tipográficos certificados superiores a 4.5:1 y navegación completa por teclado sin trampas de foco.

## 4. Evidencia de Pruebas Automatizadas
- **Node.js**: `node --test src/core/*.test.ts apps/**/*.test.ts packages/**/*.test.ts`
  - **328 pruebas pasadas** (30 suites, 0 fallos).
- **Python**: `apps/ai-service/.venv/Scripts/python.exe -m unittest discover -s apps/ai-service/tests`
  - **5 pruebas pasadas** (0 fallos).
- **Total Acumulado**: **333 pruebas automatizadas exitosas (100% de aprobación)**.
- Fase 22 cerrada formalmente con certificación de arquitectura condicional, seguridad criptográfica y accesibilidad WCAG 2.2 AA.
