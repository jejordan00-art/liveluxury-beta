# FASE 119 — RESULTADOS DE CONTROL DE TRANSMISIONES Y OBS

- **Estado al Cierre:** `broadcastEnabled = false`, `resolutionSelectionEnabled = false`.
- **Control Admin + Bloqueo Super Admin:** `ADMIN` con `broadcast.manage_global` puede alternar el flag global en staging únicamente cuando `broadcast.security_lock` está inactivo (`HTTP 403` si el `SUPER_ADMIN` activa el bloqueo superior), y el flag se restaura a `false`.
- **Tope 1080p:** Máximo `1920x1080`; configuraciones `4K`/`1440p`/`2K`/`8K` rechazadas con `HTTP 422`.
