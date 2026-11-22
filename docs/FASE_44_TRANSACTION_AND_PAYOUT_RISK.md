# FASE 44: PROTECCIÓN DE TRANSACCIONES, WEBHOOKS Y CONTROL DE LIQUIDACIONES

### 1. Guardián de Integridad de Webhooks y Prevención de Replay
Las notificaciones de eventos entrantes desde pasarelas autorizadas (Wompi, dLocal, Segpay, CCBill) se protegen mediante triple barrera:
1. **Validación Criptográfica de Firma**: Se comprueba el encabezado `x-signature` o HMAC-SHA256 con la clave secreta del proveedor antes de procesar el cuerpo.
2. **Ventana Temporal de Validez (Timestamp Check)**: Mensajes con desfase superior a 300 segundos son descartados para evitar ataques de repetición (*replay attacks*).
3. **Clave de Idempotencia Única (`idempotencyKey`)**: Registro atómico en base de datos. Si un webhook idéntico se recibe múltiples veces, el sistema responde `200 OK` pero descarta la duplicación contable en el Ledger.

---

### 2. Protección de Cambios en Cuentas de Liquidación (Payout Destination Guard)
El desvío fraudulento de pagos a modelos (*Account Takeover Payout Fraud*) se previene con controles reforzados:
- **Período de Enfriamiento Preventivo (Cooling-Off de 24 horas)**: Tras modificar un número de cuenta bancaria o billetera de pago, las solicitudes de retiro quedan en estado `PENDING_VERIFICATION` por 24 horas.
- **Reautenticación Obligatoria y Notificación Multicanal**: El cambio exige confirmación mediante contraseña actual y código OTP enviado al correo verificado de la creadora.
- **Prohibición de Alteración por Agencias o Terceros**: Una agencia o estudio jamás puede cambiar la cuenta bancaria de una modelo sin la firma digital y consentimiento explícito de la creadora titular.

---

### 3. Inteligencia y Prevención de Contracargos (Chargebacks)
- **Detección Pre-Disputa**: Identificación de compras dobles involuntarias (dos recargas idénticas en menos de 60 segundos) para ofrecer reversión amistosa automática en 1-clic antes de que el espectador recurra a su banco.
- **Dossier de Evidencias Digitales Admisibles**: En caso de disputa formal, el sistema consolida automáticamente:
  * Registro de sesión autenticada con IP y User-Agent.
  * Consumo efectivo de minutos o entrega de propinas en sala pública.
  * Términos y condiciones aceptados en el momento de la compra con marca de tiempo UTC.
