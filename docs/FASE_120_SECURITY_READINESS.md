# FASE 120 — PREPARACIÓN DE SEGURIDAD

- **RBAC 6 Roles:** `VIEWER`, `MODEL`, `STUDIO`, `MODERATOR`, `ADMIN`, `SUPER_ADMIN` validados en backend y HTTP (`403` fuera de alcance).
- **Multi-Tenant y Privacidad:** Aislamiento estricto entre estudios, usuarios, favoritos, tickets financieros y archivos privados/PPV (`403`).
- **Subidas y XSS:** Rechazo `422` de ejecutables (`.exe`/`.sh`/`MZ`), XSS y resoluciones `>1080p`.
- **Copilotos IA (95.0–101.0):** Bloqueo `403` ante manipulación de saldos, audiencia falsa, dinero real o evasión de `SUPER_ADMIN`.
