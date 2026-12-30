# 10 — Pruebas de Calidad y Estabilidad (60 Minutos)

**Estado de ejecución en vivo:** `BLOQUEADA_EXTERNA`

## Por qué no se reportan métricas de 60 minutos
Siguiendo la regla obligatoria de no inventar métricas ni resultados y no marcar la integración como funcional sin probar audio y video reales:
- En este entorno local no existen servidores LiveKit SFU ni `coturn` desplegados en Google Cloud (`gcloud`, `docker` no instalados y sin autorización presupuestaria para crear VMs RTC).
- Por tanto, **no se han medido** en vivo latencia media, jitter, pérdida de paquetes ni estabilidad de 60 minutos con flujos de audio/video reales.

## Protocolo Listo para Staging cuando se Despliegue LiveKit + coturn
1. Conectar 1 stream sintético 1080p30/60 (modelo sintética) y N espectadores sintéticos durante `60 min`.
2. Registrar `RTT`, `jitter`, `packetLoss`, reconexiones ICE, uso de `coturn` TURN relay, CPU/RAM del SFU y eventos webhook.
3. Criterio de aceptación: pérdida `< 1%`, reconexión `< 5s`, `0` fugas de memoria o salas huérfanas.
