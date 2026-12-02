# FASE 111 — EXCLUSIVE CONTENT SECURITY (92.0)

- **Visibilidad Backend**: `PUBLIC`, `FOLLOWERS`, `SUBSCRIBERS`, `PAY_PER_VIEW`, `PRIVATE_DRAFT`, `UNDER_REVIEW`, `ARCHIVED`.
- **Sin fuga de URLs**: `signedMediaUrl` es `null` cuando `unlocked === false` (sin confiar en blur CSS).
- **Anti-XSS / Anti-Malware**: títulos/textos con `<script>` o `javascript:` retornan `422 XSS_PAYLOAD_REJECTED`; extensiones ejecutables retornan `422 INVALID_MEDIA_TYPE`.
- **Delegación de Estudio**: `STUDIO` con delegación solo prepara `DRAFT` (`403` si intenta `PUBLISHED` o estudio ajeno).
