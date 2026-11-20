# Especificación FASE 7.A — Estudio de Transmisión del Creador (Studio)

## 1. Módulos y Controles del Estudio de Transmisión (`/creator/studio`)

### A. Gestión de Dispositivos Multimedia
- **Selector de Cámara y Micrófono**: Listado de dispositivos con prueba de nivel de audio en tiempo real (VU meter de 0 a 100%) y vista previa local previa a la emisión.
- **Manejo de Permisos**: Estados `PROMPT`, `GRANTED`, `DENIED`. Si el navegador deniega el acceso, muestra un mensaje accesible orientativo con botón para reintentar.

### B. Controles de Emisión y Seguridad Soberana
- **Ciclo de Estados del Studio**:
  - `PREPARING`: Vista previa local exclusiva (sin emisión a espectadores).
  - `LIVE_PUBLIC`: Emisión en vivo pública con chat y propinas habilitadas.
  - `PAUSED_PRIVACY`: Pausa instantánea con cortina de privacidad y micrófono silenciado.
  - `IN_PRIVATE_SESSION`: Sala privada exclusiva 1-a-1 con cobro por minuto activo.
  - `ENDED`: Transmisión finalizada con resumen de métricas y créditos recaudados.
- **Botón de Emergencia (`StopStreamAction`)**: Botón rojo prominente con atajo de teclado accesible `Alt + X` para corte inmediato y revocación de sesión en servidor.

### C. Monitor de Estado de Red (`NetworkStatus`)
- Semáforo de salud de transmisión: `EXCELENTE` (verde), `REGULAR` (amarillo), `CRÍTICA` (rojo).
- Métricas: Bitrate (kbps), tasa de cuadros (FPS), latencia (ms) y pérdida de paquetes (%).

### D. Bandeja de Solicitudes Privadas Entrantes
- Notificación modal o flotante cuando un espectador solicita privado: muestra nombre, créditos disponibles y duración máxima calculada.
- Acciones claras: `Aceptar Privado` (transición a privado) o `Rechazar Solicitud`.

## 2. Requisitos WCAG 2.2 AA y Ergonomía
- **Atajos de teclado seguros**: `Alt + X` (Detención de emergencia), `Alt + P` (Pausa de privacidad), `Alt + M` (Silenciar micrófono).
- **Anuncios de salud de red**: `aria-live="polite"` cuando la red se degrada a estado crítico.

## 3. Criterios de Aceptación de FASE 7.A
- [x] Contratos del Studio y máquina de estados de transmisión formalizados en TypeScript.
- [x] Gestión de solicitudes privadas y atajos de emergencia definidos.
- [x] Pruebas unitarias de transiciones de estado del Studio implementadas.
