# Fase 37 — Gobernanza Contractual, Permisos Granulares y Protección Anti-Coacción

### 1. Sistema de Permisos Granulares de Representación
Cada modelo decide taxativamente qué capacidades otorga a la agencia mediante toggles independientes:
1. `CAN_VIEW_AGGREGATED_METRICS`: Permite a la agencia ver métricas macro de audiencia y horas transmitidas (sin PII ni datos de usuarios individuales).
2. `CAN_PROPOSE_CALENDAR_EVENTS`: Permite sugerir eventos, sesiones fotográficas y horarios de transmisión en el calendario compartido.
3. `CAN_SCHEDULE_COLLABORATIONS`: Permite tramitar invitaciones de colaboración con otros talentos verificados.
4. `CAN_PREPARE_CONTENT_DRAFTS`: Permite al equipo de diseño de la agencia subir borradores para revisión.
5. `CAN_MANAGE_MARKETPLACE_PROJECTS`: Permite contratar servicios técnicos en Creator Services Marketplace en nombre del proyecto.

**Prohibiciones Absolutas del Sistema**:
- Ninguna agencia puede recibir autorización para:
  - Cambiar contraseñas o métodos MFA de la modelo.
  - Iniciar o detener transmisiones en vivo sin la presencia física y consentimiento en tiempo real de la modelo.
  - Retener pagos devengados o fondos en custodia.
  - Publicar contenido íntimo o sensible sin aprobación previa explícita de la modelo.

### 2. Contratos de Representación y Firmas Criptográficas
- Cada acuerdo de representación contiene:
  - Partes contratantes (Agencia verificada vs Modelo 18+).
  - Porcentaje de comisión contractual acordado (e.g. 15% o 20% sobre ingresos definidos).
  - Duración del acuerdo y preaviso de terminación (e.g. 15 días o rescisión inmediata por justa causa).
  - Alcance de los servicios de representación (coaching, relaciones públicas, networking).
  - Sello digital HMAC-SHA256 inmutable verificable por ambas partes.

### 3. Centro de Desvinculación Voluntaria (Offboarding & Exit Center)
- La modelo puede solicitar la terminación del contrato en cualquier momento.
- Si no existen proyectos pendientes con obligaciones contractuales no resueltas, la desvinculación se ejecuta automáticamente, revocando en el mismo instante todos los accesos compartidos y preservando la cuenta personal, saldo e historial de la modelo.

### 4. Protocolo Anti-Coacción y Denuncia Confidencial
- Canal directo de alerta de seguridad en caso de:
  - Retención o intento de secuestro de credenciales.
  - Amenazas de descalificación o difusión no autorizada de material privado.
  - Presiones económicas ilegítimas.
- La denuncia se remite en forma aislada al equipo de Trust & Safety y a la Defensoría de Modelos sin notificar a la agencia denunciada hasta que se apliquen medidas de protección preventiva.
