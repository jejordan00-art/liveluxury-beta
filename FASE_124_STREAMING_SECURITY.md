# FASE 124 — SEGURIDAD DE STREAMING, CACHÉ Y RECONEXIÓN

- **Resolución Máxima:** `1920x1080` (`360p`, `480p`, `720p`, `1080p`); `2K`/`4K`/`8K` rechazados con `HTTP 422`.
- **Reconexión Segura:** Bloqueada (`403`) si `broadcastEnabled=false` o `securityLockActive=true`; bloqueada (`409`) si el modelo detuvo intencionalmente la sesión.
- **Caché Segura:** `getCachedPublicResource` bloquea (`403`) cualquier clave `ppv`, `private`, `vault`, `ledger`, `balance`, `payout` o `token`.
