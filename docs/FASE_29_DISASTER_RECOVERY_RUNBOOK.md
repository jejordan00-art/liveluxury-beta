# Runbook de Recuperación ante Desastres y Procedimientos SRE — LiveLuxury 10.0 (Fase 29)

**Fecha de Vigencia:** 21 de Noviembre de 2026  
**Área Responsable:** Site Reliability Engineering (SRE) & DevOps  
**Clasificación:** Operacional Interno  

---

## 1. Niveles de Severidad de Incidentes (SEV Levels)

| Nivel | Definición de Impacto | RTO (Tiempo Máx. Recuperación) | RPO (Pérdida Máx. Datos) | Escalamiento |
| :---: | :--- | :---: | :---: | :--- |
| **SEV-1** | Indisponibilidad total del sitio, caída del ledger financiero o vulneración de datos de identidad. | **< 15 minutos** | **0 segundos** (ACID inmutable) | Alerta inmediata a SRE Lead, Tech Lead y Oficial de Cumplimiento. |
| **SEV-2** | Caída de un nodo principal de streaming SFU, degradación en pasarela de pagos o interrupción de chat. | **< 30 minutos** | **< 1 minuto** | Alerta a Ingeniero On-Call y equipo de Streaming. |
| **SEV-3** | Falla de servicio secundario (recomendaciones IA, procesamiento no crítico de miniaturas). | **< 2 horas** | **< 1 hora** | Ticket en cola normal con degradación suave (Graceful Degradation). |
| **SEV-4** | Defecto cosmético, lentitud menor en analítica o inconsistencia de estilos en navegador antiguo. | **< 24 horas** | **N/A** | Registro en backlog de mantenimiento. |

---

## 2. Procedimientos Operativos Estándar (Runbooks)

### RUNBOOK-01: Caída de Nodo de Streaming SFU (WebRTC / WHIP)
- **Síntoma:** Pérdida masiva de heartbeats en nodo `sfu-bogota-01`, incremento repentino de buffer time en espectadores.
- **Acción Automática (Nivel 3):**
  1. Validar que el nodo secundario `sfu-virginia-01` (o edge redundante) tiene capacidad disponible (< 60% CPU).
  2. Emitir comando WebSocket a los reproductores de la sala para renegociar SDP Offer hacia el nodo secundario preservando el token de sesión.
  3. Comprobar recepción de frames en el reproductor en un plazo no mayor a 5 segundos.
  4. Si la modelo emite por OBS, actualizar dinámicamente la URL de retransmisión sin exigir nueva stream key.
- **Verificación:** Telemetría de bitrate > 2500 kbps y packet loss < 2.5%.

### RUNBOOK-02: Saturación o Timeout en Base de Datos PostgreSQL
- **Síntoma:** Conexiones activas > 90% del pool, latencia de consultas > 800ms.
- **Acción Controlada (Nivel 4 / Aprobación Humana):**
  1. El sistema activa circuit breaker en lecturas no esenciales (recomendaciones, historial antiguo).
  2. Enrutar consultas de solo lectura hacia la réplica de lectura si está configurada y sincronizada (lag < 1s).
  3. Terminar conexiones inactivas en estado `idle in transaction` que superen los 30 segundos.
  4. **PROHIBIDO:** No ejecutar migraciones ni reiniciar la base de datos de producción automáticamente mientras existan transacciones de shows privados o cobros por minuto en curso.

### RUNBOOK-03: Indisponibilidad o Error 503 en Pasarela de Pago Adulta
- **Síntoma:** La pasarela primaria (ej. Segpay) responde con errores 500/503 o timeouts consecutivos (> 3 fallos).
- **Acción Automática (Nivel 3):**
  1. Abrir Circuit Breaker (`OPEN`) para la pasarela afectada para no congelar solicitudes de usuario.
  2. Si el mercado tiene otra pasarela contratada y aprobada (ej. CCBill), conmutar el enrutador de pagos automáticamente.
  3. Si no existe pasarela alternativa habilitada para dicho país, mostrar mensaje amigable al espectador y habilitar compra mediante soporte supervisado o métodos sandbox.
  4. **PROHIBIDO:** No reintentar cargos automáticamente sobre tarjetas de crédito para evitar duplicaciones o bloqueos antifraude.

### RUNBOOK-04: Desconexión Inesperada de Transmisión por OBS
- **Síntoma:** Fin abrupto de ingesta RTMP/WHIP sin solicitud explícita de finalización por la modelo.
- **Acción Automática (Nivel 2):**
  1. La sala entra en estado de gracia `PAUSED_RECONNECTING` durante un máximo de 60 segundos.
  2. Se muestra cortina de cortesía al espectador con temporizador regresivo.
  3. Los cobros por minuto de shows privados se pausan inmediatamente para proteger los fondos del usuario.
  4. Si la modelo restablece la conexión dentro de los 60 segundos, la sala se reanuda de manera transparente.
  5. Si expira el tiempo, la sala se cierra ordenadamente y se liberan las reservas de tokens.

---

## 3. Plan de Recuperación ante Desastres (Disaster Recovery Plan)

1. **Backups Diarios Cifrados:** Respaldo completo de esquemas y datos a las 02:00 COT, cifrados con AES-256-GCM.
2. **Pruebas de Restauración en Sandbox:** Cada 7 días, un worker automatizado restaura el último backup en una instancia efímera de pruebas y ejecuta la suite de integridad contable (Doble entrada de Ledger).
3. **Aislamiento Multi-Tenant:** Ningún procedimiento de recuperación podrá mezclar datos de diferentes estudios ni saltarse el aislamiento criptográfico de identificaciones.
