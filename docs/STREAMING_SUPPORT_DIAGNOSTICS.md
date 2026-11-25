# Diagnóstico Técnico de Streaming

- `runStreamingObsDiagnostics` evalúa bitrate, FPS, pérdida de paquetes, protocolo (`WEBRTC`/`WHIP`/`RTMP`), cámara y micrófono.
- Invariantes verificadas: `accessedPrivateVideo: false` y `requestedFullStreamKey: false`.
