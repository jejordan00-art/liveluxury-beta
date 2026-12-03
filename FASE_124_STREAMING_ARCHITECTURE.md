# FASE 124 — ARQUITECTURA DE STREAMING Y MATRIZ COMPARATIVA

## 1. Flujo Real
`MODELO -> CÁMARA/OBS -> CAPTURA -> INGESTA AUTORIZADA (≤1080p, broadcastEnabled & !securityLock) -> MOTOR MULTIMEDIA -> DISTRIBUCIÓN -> REPRODUCTOR ESPECTADOR`

## 2. Matriz Comparativa de Tecnologías
| TECNOLOGÍA | USO | COMPATIBILIDAD | VENTAJAS | LIMITACIONES | RECURSOS | RECOMENDACIÓN |
|---|---|---|---|---|---|---|
| WebRTC + LiveKit / mediasoup | Baja latencia interactiva | Navegadores + OBS WHIP/WebRTC | Baja latencia bidireccional | Requiere nodo SFU dedicado | CPU/Ancho de banda por sala | Opción principal al aprobar infraestructura |
| OBS Studio + RTMPS + LL-HLS | Emisión estable one-to-many | OBS nativo | Alta compatibilidad y CDN | Mayor latencia que WebRTC | Ingesta + transcodificador | Complementario para grandes salas |
| Node.js HTTP/WS Actual (Local) | Control plane, señalización y staging | Integrado en `main.ts` | Cero infraestructura extra en staging | No reemplaza SFU multimedia productivo | Bajo consumo local | Mantener como control plane SSOT |
