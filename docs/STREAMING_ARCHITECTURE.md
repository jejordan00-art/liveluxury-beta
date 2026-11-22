# Streaming & Broadcast Architecture 31.0

## 1. Pipeline Multimedia de Extremo a Extremo
- **Ingesta:** WebRTC directo en navegador para transmisión nativa sin plugins, o ingesta RTMP/WHIP para OBS Studio y codificadores externos.
- **Distribución:** P2P para salas interactivas privadas y distribución edge HLS/WebRTC Simulcast para salas masivas.
- **Perfiles ABR:** 1080p60 (6000 kbps), 720p60 (3500 kbps), 480p30 (1500 kbps), 360p30 (800 kbps).
- **Latencia:** Sub-segundo (< 500 ms) en modo interactivo bidireccional y < 2.5 s en HLS Ultra-Low Latency.
