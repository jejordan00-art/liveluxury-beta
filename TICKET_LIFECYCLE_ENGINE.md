# Motor de Ciclo de Vida de Tickets (11 Estados)

Estados soportados: `NUEVO`, `EN_CLASIFICACION`, `ASIGNADO`, `EN_ATENCION`, `ESPERANDO_AL_USUARIO`, `ESPERANDO_A_PROVEEDOR`, `ESCALADO`, `EN_INVESTIGACION`, `RESUELTO`, `CERRADO`, `REABIERTO`.
- Cada transición registra `from`, `to`, `actorId`, `actorRole`, `reason` y `timestampUtc`.
- **Invariante Crítica:** La IA jamás puede transicionar a `RESUELTO` ni `CERRADO` un ticket `isCriticalSafetyCase === true`.
