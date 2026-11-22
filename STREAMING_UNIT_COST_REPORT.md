# Reporte de Costos Unitarios de Streaming (Streaming Unit Economics)
## Fase 52 — LiveLuxury Business Intelligence

### 1. Costo por Hora de Transmisión Activa (Modelo)
- Perfil de Ingesta: 1080p60 a 4,500 kbps de bitrate + 128 kbps audio (~4.628 Mbps).
- Consumo de Ancho de Banda: 4.628 Mbps * 3,600 s / 8,000 = ~2.08 GB por hora.
- Costo de Egress: 2.08 GB * $0.012 USD/GB = **$0.025 USD / hora de ingesta**.
- Prorrateo de CPU y Transcodificación Simulcast: **$0.0638 USD / hora**.
- **Costo Total por Hora de Transmisión Activa**: **$0.0888 USD / hora**.

### 2. Costo por Espectador-Hora (Viewer-Hour)
- Perfil Promedio de Salida (ABR Mixto 720p/1080p): ~2,200 kbps.
- Ancho de Banda por Espectador: 2.2 Mbps * 3,600 s / 8,000 = ~0.99 GB por hora.
- Costo de Distribución SFU: 0.99 GB * $0.012 USD/GB = **$0.0118 USD / espectador-hora**.\n