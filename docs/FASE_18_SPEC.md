# FASE 18: Especificación del Microservicio Python FastAPI de IA

## 1. Objetivos del Módulo
- Establecer el microservicio auxiliar en Python 3.12 con FastAPI (`apps/ai-service`) para procesamiento asistido por Inteligencia Artificial.
- Garantizar aislamiento estricto: NestJS es la única fuente de verdad para identidad, permisos, roles, dinero y acceso a streaming.
- **Invariante Inviolable**: El microservicio de Python jamás autoriza pagos, emisiones en vivo ni altera saldo o permisos de usuario.
- Implementar autenticación interna de servicio a servicio (`X-Internal-AI-Key`), interruptor de emergencia (*kill-switch* / *circuit breaker*), límites de tiempo de respuesta (timeout máximo de 500 ms) y degradación elegante.

## 2. Invariantes de Seguridad y Privacidad
- **Cero Exposición de Datos Críticos**:
  - Queda terminantemente prohibido transmitir a modelos de IA externos:
    1. Video íntimo en vivo o grabado.
    2. Documentos de identidad (cédulas, pasaportes) o biometría de verificación KYC.
    3. Datos bancarios o de tarjetas de crédito.
- **Entrada No Confiable y Sanitización**:
  - Todo texto enviado al servicio de IA (como mensajes de chat o perfiles) se procesa como texto no confiable, aplicando defensas contra inyección de prompts (*prompt injection*).
- **Degradación Elegante (Fallback Heurístico)**:
  - Si el microservicio de IA está apagado, saturado, responde con error o supera el umbral de 500 ms, el backend NestJS continúa operando normalmente recurriendo a los motores de reglas locales (como el `ChatEngine` heurístico de Fase 13).

## 3. Arquitectura y Contratos de Comunicación
- **Ubicación**: `apps/ai-service/`
- **Pila Tecnológica**: Python 3.12, FastAPI, Pydantic v2, Uvicorn, Pytest.
- **Endpoints Base**:
  - `GET /health`: Diagnóstico de salud, versión, estado de circuit breaker y tiempo activo.
  - `GET /metrics`: Métricas de latencia, peticiones procesadas y estado del servicio.
  - `POST /admin/circuit-breaker`: Control administrativo para activación/desactivación del interruptor de emergencia.
  - `POST /api/v1/inspect/text`: Análisis y pre-moderación preliminar asistida de texto.
- **Seguridad en Tránsito**:
  - Autenticación mutua mediante cabecera interna `X-Internal-AI-Key`. Peticiones sin clave válida devuelven HTTP `401 UNAUTHORIZED`.

## 4. Criterios de Aceptación
- Microservicio FastAPI funcional con dependencias mínimas y configurables.
- Autenticación interna verificada con rechazo de accesos no autorizados.
- Esquemas Pydantic tipados y validados para solicitudes y respuestas.
- Cliente TypeScript en NestJS (`apps/api/src/ai/ai-service-client.ts`) con circuit breaker, timeouts configurables y fallback reactivo.
- Pruebas automatizadas en Python y TypeScript aprobadas al 100%.
