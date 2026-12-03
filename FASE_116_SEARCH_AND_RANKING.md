# FASE 116 — MOTOR DE BÚSQUEDA, FILTROS Y RANKING EXPLICABLE

## 1. Endpoints REST (`/api/v1/discovery-center/*`)
- `GET /overview`, `GET /home`, `GET /search`, `GET /autocomplete`
- `GET /categories`, `POST /categories`, `POST /categories/toggle`
- `POST /creator/tags`, `POST /creator/profile`
- `GET/POST /favorites`, `GET/POST /following`
- `GET /related`, `GET /recommendations`, `POST /personalization`
- `POST /ppv-access`, `GET /analytics/creator`, `GET /analytics/studio`
- `POST /featured`, `GET /moderation`, `POST /moderation/resolve`
- `POST /flags/toggle`, `POST /broadcast/toggle`, `POST /broadcast/security-lock`
- `POST /copilot`, `GET /audit`, `POST /demonstration`

## 2. Criterios de Ranking y Seguridad
- Coincidencia exacta de nombre artístico (`+100`), parcial (`+75`), etiqueta (`+60`), biografía/categoría (`+35`), impulso legítimo de nuevo creador verificado (`+10`) y suscripciones confirmadas reales (`+0..25`).
- Exclusión automática desde backend de cuentas `SUSPENDED`, `PRIVATE` o `RESTRICTED`.
- Cero indexación de nombres legales privados, datos bancarios o URLs de contenido PPV.
- Tope estricto de resolución `1920x1080` (`1080p`): cualquier solicitud `4K`/`1440p`/`2K`/`8K` retorna `HTTP 422`.
