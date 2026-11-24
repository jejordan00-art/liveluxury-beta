# Lista de Comprobación Técnica Pre-Transmisión

## 1. Parámetros Evaluados
1. **Verificación de Edad 18+ (USC § 2257 / KYC):** Condición excluyente. Si falta, la transmisión queda bloqueada de inmediato (`BLOCKED`).
2. **Resolución y FPS de Video:** Mínimo recomendado 720p @ 30 FPS; óptimo 1080p @ 60 FPS o 4K.
3. **Tasa de Bits del Codificador (Bitrate):** Umbral mínimo 2500 kbps para evitar macrobloques o artefactos.
4. **Calibración de Audio:** Frecuencia de muestreo mínima 44.1 kHz / 48 kHz y verificación de nivel de entrada sin distorsión.
5. **Estabilidad de Conexión:** Pérdida de paquetes <= 1.0%, fluctuación (jitter) <= 30ms, latencia <= 150ms.
6. **Estructura de Sesión:** Recomendación de contar con al menos una meta de sala y agenda temática definida.
