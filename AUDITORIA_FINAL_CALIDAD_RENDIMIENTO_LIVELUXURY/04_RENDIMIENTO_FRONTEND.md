# 04. Rendimiento del Frontend

## Medición Real de Activos
- `platform_showcase.html`: `3,297,054` bytes (~`3.14 MB`).
- `index.html`: `3,297,054` bytes (~`3.14 MB`, paridad binaria `True` respecto a `platform_showcase.html`).
- **Herramientas `lighthouse` / `axe` CLI:** `NOT_AVAILABLE` en el entorno local (no se inventan puntuaciones).

## Hallazgos Técnicos
- **OBS-FE-01 (`MEDIUM` / `OPEN`):** La interfaz pública principal se sirve como un documento HTML monolítico de ~`3.14 MB` que agrupa todas las vistas de los 6 roles en un solo archivo. Para beta privada controlada funciona sin errores JS, pero para escala comercial conviene dividir por rutas o carga diferida de vistas administrativas/creador.
