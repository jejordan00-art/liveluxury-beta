# FASE 115 — FEATURE FLAG PERMISSIONS & BROADCAST GOVERNANCE (96.0)
- `broadcast.manage_global`: permite al `ADMIN` autorizado habilitar/deshabilitar globalmente la transmisión en staging sin encender cámaras ni emisiones individuales.
- `broadcast.security_lock`: exclusivo de `SUPER_ADMIN`; si está activo, bloquea (`403`) cualquier intento del `ADMIN` de habilitar transmisiones.
- Validación de dependencias (`409 MISSING_DEPENDENCY`) y bloqueo de PSP productivo no aprobado (`409 MISSING_APPROVED_PROVIDER`).
