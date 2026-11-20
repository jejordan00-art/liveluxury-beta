# FASE 19: Especificación de IA para Moderación Asistida y Soporte (HITL)

## 1. Objetivos del Módulo
- Integrar clasificación y pre-moderación asistida por Inteligencia Artificial para contenidos textuales en tiempo real (mensajes de chat, biografías de perfiles y tickets de soporte).
- Implementar el principio inviolable de **Human-in-the-Loop (HITL)**: La IA asiste y prioriza, pero las decisiones disciplinarias graves (suspensión de cuentas, reportes legales, expulsión) requieren confirmación humana por parte de un moderador o administrador (`ADMIN`).
- Establecer una cola de revisión priorizada basada en severidad y confianza del modelo.
- Proveer degradación elegante: en caso de fallo, timeout o desconexión del microservicio de IA (Python FastAPI), el sistema recurre inmediatamente a las reglas heurísticas locales (Fase 13).

## 2. Taxonomía de Clasificación y Severidad
- **Niveles de Severidad**:
  - `CRITICAL`: Explotación o sospecha de menores (`SAFETY_CHILD_EXPLOITATION`), amenazas de violencia física. Bloqueo inmediato preventivo y notificación prioritaria a moderadores.
  - `HIGH`: Intento de fraude financiero (`FINANCIAL_FRAUD_SOLICITATION`), extorsión, acoso severo (`HARASSMENT_TOXICITY`).
  - `MEDIUM`: Solicitud o intercambio de contacto fuera de la plataforma (`CONTACT_EXCHANGE_OFFPLATFORM`), spam comercial insistente (`COMMERCIAL_SPAM`).
  - `LOW`: Lenguaje vulgar leve o advertencias menores sin transgresión legal directa.
- **Acciones Sugeridas por IA**:
  - `ALLOW`: Contenido seguro sin infracciones detectadas.
  - `FLAG`: Mensaje entregado pero marcado para revisión humana o advertencia suave.
  - `BLOCK`: Mensaje retenido preventivamente en el chat; requiere revisión humana si es disputado.
  - `ESCALATE_HUMAN`: Elevación urgente a la bandeja de moderadores con congelamiento preventivo de permisos de chat.

## 3. Invariantes de Seguridad y Privacidad
- **Cero Autonomía Punitiva Irreversible**: La IA nunca ejecuta baneos permanentes de cuenta, bloqueos de fondos en el Ledger ni reportes a autoridades policiales sin ratificación humana expresa.
- **Protección de Datos Sensibles**: No se envían a la IA documentos de identidad KYC, imágenes o videos íntimos, ni números completos de cuentas o tarjetas bancarias.
- **Entrada No Confiable**: Todo texto de usuario es saneado para neutralizar inyecciones de prompts (*prompt injection*) dirigidas a eludir filtros éticos.
- **Auditoría Inmutable**: Toda resolución humana registra el identificador del revisor, marca temporal ISO, dictamen aplicado y justificación.

## 4. Criterios de Aceptación
- Motor `AiModerationEngine` en NestJS con tipado estricto de tareas y taxonomías.
- Encolamiento priorizado automático: casos `CRITICAL` y `HIGH` se posicionan al frente de la cola de revisión humana.
- Flujo de resolución humana: interfaz administrativa para aprobar, rechazar o desestimar reportes con justificación.
- Fallback automático hacia reglas locales cuando el microservicio de IA está inaccesible o con *circuit breaker* abierto.
- Suite de pruebas unitarias con 100% de éxito.
