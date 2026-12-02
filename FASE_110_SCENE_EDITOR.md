# FASE 110 — VISUAL SCENE & LAYER EDITOR (91.0)

- **Escenas Persistentes**: `createScene`, `renameScene`, `duplicateScene`, `deleteScene`, `listScenes`.
- **Capas**: `upsertOverlay` con `layerId`, `zIndex`, `locked` (`409 LAYER_LOCKED`), `visible`, `opacity`, `xPct/yPct`, `widthPct/heightPct`, `animation`, sanitización XSS (`422 XSS_PAYLOAD_REJECTED`) y aislamiento por creador (`403`).
- **Plantillas (8)**: `tpl-minimal`, `tpl-nocturno`, `tpl-violeta`, `tpl-calido`, `tpl-editorial`, `tpl-neon-discreto`, `tpl-estudio-pro`, `tpl-blank`.
- **Versiones / Snapshots**: `saveSnapshot` y `restoreSnapshot` (hasta 10 versiones por modelo).
