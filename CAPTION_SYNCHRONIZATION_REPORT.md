# Reporte de Sincronización Audio-Video-Subtítulo

## 1. Metodología de Sincronización
- **Presentation Time Stamps (PTS):** Cada paquete de subtítulo viaja con marcas de tiempo sincronizadas con el reloj maestro del stream WebRTC/HLS.
- **Jitter Buffer Adaptativo:** El reproductor compensa fluctuaciones de red locales manteniendo los subtítulos alineados con el movimiento labial de la modelo con un margen de desfase inferior a 120 ms (imperceptible para el ojo humano).
