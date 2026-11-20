# FASE 13: Especificación de Chat y Moderación en Tiempo Real

## 1. Objetivos del Módulo
- Proveer un canal de chat seguro, interactivo y en tiempo real para salas públicas y privadas.
- Proteger activamente a modelos y espectadores mediante filtrado preventivo de contenido ilícito o dañino, control de spam/flood y herramientas de reporte y sanción.
- Asegurar que todo incidente o bloqueo crítico genere registros de auditoría para revisión humana obligatoria.

## 2. Requisitos y Criterios de Aceptación
- **Tipos de Mensajes**:
  - `TEXT`: Mensaje estándar enviado por usuario autenticado (espectador o creador).
  - `TIP_ANNOUNCEMENT`: Anuncio de sistema generado tras el envío de una propina simulada (TEST credits).
  - `SYSTEM`: Notificaciones operativas de sala (inicio, pausa, advertencias, silenciamientos).
- **Filtrado Preventivo de Contenido**:
  - Bloqueo inmediato (`BLOCKED`) de mensajes con términos de tolerancia cero (CSAM, amenazas de violencia, doxxing, acoso explícito o intentos de contacto personal no autorizado).
  - Marcado preventivo (`FLAGGED`) para mensajes con lenguaje potencialmente ofensivo o spam repetitivo.
  - Sanitización estricta de HTML/caracteres para prevenir inyecciones XSS.
- **Control de Frecuencia (Rate-Limiting / Anti-flood)**:
  - Ventana deslizante para espectadores (ej. máximo 5 mensajes por cada 10 segundos). Rechazo con código de error comprensible si se excede el límite.
  - Creadores y moderadores de sala con límites ampliados o sin restricción operativa.
- **Herramientas de Moderación en Vivo**:
  - Silenciamiento temporal (`MUTE`) de usuarios en sala por parte de la modelo o moderador (ej. 5 o 15 minutos).
  - Expulsión (`KICK`) de espectadores problemáticos.
- **Reportes y Revisión Humana**:
  - Capacidad de cualquier usuario autenticado de reportar mensajes o conductas con categoría (`HARASSMENT`, `SPAM`, `ILLEGAL_CONTENT`, `OTHER`).
  - Cola de reportes con estados: `PENDING`, `REVIEWED_ACTIONED`, `REVIEWED_DISMISSED`.
  - Prohibición de descartar o cerrar reportes automáticamente sin intervención o supervisión humana.

## 3. Arquitectura y Dependencias
- `apps/api/src/chat/types.ts`: Definición de interfaces de mensajes, eventos, reportes y estados de moderación.
- `apps/api/src/chat/chat-engine.ts`: Motor puro de validación, filtrado semántico, control de flood, mutes y cola de auditoría de reportes.
- Compatible con eventos sobre WebRTC DataChannel (LiveKit) y transporte WebSocket/HTTP.
