# FASE 120 — PREPARACIÓN DE STREAMING Y OBS

- **Estado al Cierre:** `broadcastEnabled = false`, `resolutionSelectionEnabled = false`.
- **Política Heredada:** `ADMIN` con `broadcast.manage_global` puede alternar el flag global en staging solo cuando `broadcast.security_lock` (`SUPER_ADMIN`) está inactivo; habilitar el flag no enciende cámaras ni inicia emisiones.
- **Límite Estricto:** Máximo `1920x1080` (`1080p`); `4K`/`2K`/`1440p`/`8K` rechazados con `HTTP 422`.
