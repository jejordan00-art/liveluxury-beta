# Arquitectura de Procesamiento de Video

- `externalFfmpegVideoTranscoder: 'PENDIENTE DE INFRAESTRUCTURA'` (verificado con `where ffmpeg` -> no instalado en este host).
- El pipeline asíncrono (`SYNTHETIC_VIDEO_PIPELINE`) modela recorte, bitrate y miniatura sin bloquear el servidor web principal, listo para conectar workers FFmpeg dedicados.
