# Fase 38 — Calendario Editorial Inteligente, Cola de Publicación y Analítica

### 1. Calendario Editorial Inteligente (Smart Editorial Calendar)
- Integrado con Creator Calendar y agencias autorizadas.
- Vistas interactivas: Mensual, Semanal y Agenda por Canales.
- Permite programar publicaciones con fecha, hora exacta en zona horaria local (COT - America/Bogota) y validación previa de políticas.

### 2. Cola de Publicación Asíncrona (Publishing Job Queue)
- Arquitectura desacoplada basada en cola de tareas con control de estados:
  - `DRAFT`: Edición preliminar.
  - `VALIDATING`: Verificación de derechos, consentimiento y políticas del destino.
  - `SCHEDULED`: En espera de la fecha/hora de publicación programada.
  - `PROCESSING`: Transcodificación FFmpeg o reencuadre multiformato en workers.
  - `PUBLISHED`: Confirmación formal emitida por la API o plataforma interna.
  - `POLICY_BLOCKED`: Rechazado por incompatibilidad de política antes de emitir la petición.
  - `FAILED`: Error de conexión o token revocado con reintentos exponenciales seguros.
- **Idempotencia Transaccional**: Cada trabajo cuenta con un identificador único SHA-256 para prevenir envíos duplicados ante microcortes de red.

### 3. Estudio de Subtítulos y Transcripción
- Generación de subtítulos automáticos sincronizados por bloques de tiempo.
- Edición de texto y estilos visuales antes de exportar o incrustar.
- Exportación directa en formatos `.srt` y `.vtt`.

### 4. Analítica de Rendimiento y Atribución
- Medición de visualizaciones, clics en enlaces autorizados y tasa de interacción.
- Atribución UTM limpia para evaluar qué publicaciones generan nuevos seguidores y espectadores en las salas en vivo.
