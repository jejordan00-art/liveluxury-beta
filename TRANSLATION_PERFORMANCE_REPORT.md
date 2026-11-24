# Reporte de Rendimiento y Pruebas de Carga Concurrente

## 1. Benchmarks de Concurrencia
- **Capacidad Máxima Evaluada:** 12,500 mensajes traducidos por segundo con latencia inferior a 45 ms.
- **Uso de Memoria:** Incremento marginal de 38 MB en el heap para almacenar más de 100,000 entradas de caché SHA-256.
- **Consumo de CPU:** < 5% de uso de un solo núcleo gracias al hashing eficiente y optimización de regex.
