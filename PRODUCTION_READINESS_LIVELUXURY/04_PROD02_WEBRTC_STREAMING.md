# 04 — PROD-02: WebRTC SFU, Streaming 1080p y TURN/STUN Dedicado

**Estado:** `BLOCKED_EXTERNAL` (`BROADCAST_ENABLED=false` en configuración productiva; señalización y salas controladas validadas en staging).

## Estado Actual
- El backend gestiona salas públicas, privadas, VIP, bloqueos geográficos por ciudad/departamento (`packages/database/postgres-kyc-repository.ts`) y control de acceso por sesión/rol.
- La transmisión multiusuario masiva a 1080p requiere un SFU dedicado con servidores TURN/STUN sobre UDP/TCP/TLS, fuera de las restricciones de Cloud Run sin estado.

## Arquitectura Objetivo de Producción
1. **SFU Dedicado:** Despliegue de LiveKit o Mediasoup en instancias Compute Engine / GKE con autoscaling por CPU y ancho de banda, exponiendo puertos RTC (`443/TCP` TURN-TLS, `50000-60000/UDP`).
2. **Servidores TURN/STUN (coturn):** Credenciales efímeras HMAC por sesión emitidas por el backend (`TTL <= 1h`) para atravesar NAT corporativos/móviles sin exponer IPs reales de modelos ni espectadores.
3. **Ingesta OBS (RTMP/WHIP):** Autenticación por stream key rotatoria ligada a verificación KYC aprobada y límite máximo de bitrate/resolución **1080p**.
4. **Monitoreo de Calidad:** Recolección de métricas `jitter`, `packetLoss`, `bitrate` y desconexión automática ante violaciones de moderación.

## Criterio de Aceptación
- Prueba de carga controlada con transmisión simultánea 1080p, latencia `< 1.5s`, pérdida de paquetes `< 1%` y reconexión automática verificada antes de activar `BROADCAST_ENABLED=true`.
