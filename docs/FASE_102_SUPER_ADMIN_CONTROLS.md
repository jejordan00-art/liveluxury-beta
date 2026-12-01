# FASE 102 — Controles Exclusivos de SUPER_ADMIN y Restricciones de Emisión

- **Acciones Exclusivas `SUPER_ADMIN`:** `broadcast.enable`, `broadcast.disable`, `broadcast.resolution.enable`, `broadcast.resolution.disable`, `broadcast.quality_profile.enable`, `broadcast.quality_profile.disable`.
- **Protección Backend:** cualquier otro rol (`VIEWER`, `MODEL`, `STUDIO`, `MODERATOR`, `ADMIN`) recibe `HTTP 403 SUPER_ADMIN_ONLY_ACTION`. Exige MFA, reautenticación y auditoría SHA-256 inmutable.
- **Tope 1080p:** resoluciones `1440p`/`2K`/`4K`/`8K` rechazadas con `HTTP 422 RESOLUTION_EXCEEDS_MAX_1080P_POLICY`.
- **Estado Inicial y de Cierre:** `broadcast_enabled = false`, `broadcast_resolution_selection_enabled = false`, `broadcast_max_width = 1920`, `broadcast_max_height = 1080`.
