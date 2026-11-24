# Inteligencia de Calidad de Streaming y Diagnóstico

## 1. Monitoreo Continuo del Flujo
- **Detección de Caídas de Cuadros (Dropped Frames):** Alerta a la modelo si el codificador supera el 5% de cuadros perdidos por saturación de CPU o GPU.
- **Adaptación Dinámica ABR:** Ajusta automáticamente los perfiles de transcodificación (1080p, 720p, 480p, 360p) entregados a los espectadores según el ancho de banda de cada receptor.
- **Recuperación Automática de Conexión:** Ventana de reconexión de 90 segundos para que un fallo efímero de ISP no cierre la sala ni disperse la audiencia.
