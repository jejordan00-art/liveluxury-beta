# PRODUCTION STAFFING AND ON-CALL ROTATION
## PRODUCTION OPERATIONS & COMMERCIAL LAUNCH MANAGEMENT 30.0
### ESTRUCTURA DEL EQUIPO OPERATIVO, ROLES Y COBERTURA DE GUARDIAS

---

### 1. ROLES Y RESPONSABILIDADES EN OPERACIÓN COMERCIAL

1. **Incident Commander (Responsable de Operaciones):** Autoridad máxima durante incidentes críticos P0/P1; única persona facultada para activar kill-switches o pausas de emergencia.
2. **SRE On-Call Lead:** Supervisión de servidores, balanceadores, cuotas de red WebRTC, latencia y disponibilidad de bases de datos.
3. **Backend & Financial Auditor:** Supervisión de conciliaciones del libro mayor, integridad de billeteras y prevención de fraude.
4. **Trust & Safety / Lead Moderator:** Revisión de incidentes HITL en salas de modelos, validación de KYC biométrico y denuncias DMCA/2257.

### 2. ESQUEMA DE GUARDIAS ON-CALL

- **Cobertura 24/7:** División en 2 turnos rotativos de 12 horas con traspaso de guardia formal (Handover Notes).
- **Herramientas de Alerta:** Integración con webhook de monitoreo y tiempo máximo de reconocimiento (Ack) de 5 minutos para alertas P0.
