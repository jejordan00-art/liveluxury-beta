# 19. Capacidad Demostrada y Clasificación Final

## Respuestas Exactas (Criterios de Aceptación)
1. **Concurrentes probados realmente:** `10`, `25`, `50` y `100` usuarios sintéticos HTTP locales (`2,000` solicitudes totales, `0` errores).
2. **Latencia medida:** `p50` `8.73 -> 50.44 ms`; `p95` `47.84 -> 100.07 ms`; `p99` `54.97 -> 105.21 ms`.
3. **Primer cuello de botella:** Contención del event-loop único en CPU local + dependencia de memoria local (`Map`/`Set`) sin Cloud SQL/Redis conectados.
4. **Componentes escalables hoy:** Frontend estático y `apps/ai-service` (stateless).
5. **Dependencias que impiden escalar:** `PROD-01` (Cloud SQL PG 16 / Redis 7), `PROD-03` (LiveKit SFU / `coturn`), y Redis Pub/Sub para WebSocket.
6. **Recursos adicionales:** Cloud Run autoscaling configurado + Cloud SQL + Memorystore Redis + LiveKit/TURN.
7. **Costos pendientes:** Cómputo Cloud Run, Cloud SQL, Memorystore, LiveKit/TURN, Sumsub/CCBill, SMTP y Cloud Logging.
8. **Riesgos de seguridad al escalar:** Desincronización de revocaciones JWT, rate limit y saldos si se corren `>= 2` réplicas sin DB/Redis compartidos.

**Clasificación oficial:** **`SCALABILITY_NOT_READY`** para producción multi-instancia (y **`SCALABILITY_CONDITIONAL`** en instancia única sandbox hasta `100` concurrentes HTTP medidos).
