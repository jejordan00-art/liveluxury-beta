# 09. Escalabilidad de Streaming (LiveKit / WebRTC / coturn)

- **Capacidad del código:** `LivekitSfuService` (`4/4 PASS`) y `LiveStreamingOrchestrator` (`6/6 PASS`) gestionan tokens HMAC por rol, salas privadas y credenciales efímeras `coturn`.
- **Capacidad del servicio y contratada:** **`0` capacidad productiva contratada (`BLOCKED` — `PROD-03`, `BROADCAST_ENABLED=false`)**. No se han realizado pruebas de ancho de banda ni CPU sobre nodos LiveKit/TURN reales.
