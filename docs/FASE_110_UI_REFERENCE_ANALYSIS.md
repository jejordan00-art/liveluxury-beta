# FASE 110 — FUNCTIONAL REFERENCE ANALYSIS (LEGITIMATE BENCHMARK)

| REFERENCIA | FUNCIONALIDAD OBSERVADA | VENTAJA | LIMITACIÓN | ADAPTACIÓN ORIGINAL | COMPONENTE DEL PROYECTO |
|---|---|---|---|---|---|
| OBS Studio | Organización Escenas + Fuentes + Vista previa | Flujo rápido de cambio de escena | Curva técnica alta para nuevos creadores | Estudio 3 columnas con 8 plantillas y bloqueo de capas | `#view-creator-workspace` + `CreatorStreamingWorkspaceEngine` |
| StreamElements | Overlays por Browser Source URL | Integración ligera en OBS | Dependencia de URLs externas si no se protegen | URL con firma HMAC revocable y tope 1080p | `generateBrowserSource` / `revokeBrowserSource` |
| Twitch / YouTube Studio | Separación clara creador vs moderador vs admin | Menos errores operativos | Mezcla ocasional de vistas | Módulos y rutas separados por rol en backend (`ROLE_MODULES_MAP`) | `getRoleModules` + `setGlobalBroadcastToggle` |
