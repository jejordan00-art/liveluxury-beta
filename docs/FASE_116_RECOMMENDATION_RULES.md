# FASE 116 — REGLAS DE RECOMENDACIÓN RESPONSABLE Y COPILOTO IA 97.0

1. **Determinismo y Explicabilidad:** Todas las recomendaciones incluyen `recommendationType` (`EXPLAINABLE_DETERMINISTIC` u `ORGANIC_DETERMINISTIC`) y `explanation` legible.
2. **Privacidad y Consentimiento:** Si el espectador desactiva la personalización (`optIn: false`), el sistema retorna `personalized: false` y limpia el historial de búsqueda del usuario.
3. **Transparencia de Destacados:** Los perfiles destacados se etiquetan explícitamente como `EDITORIAL`, `PROMOTED` o `ALGORITHMIC` con `featuredReason` obligatorio.
4. **Copiloto IA 97.0 (`AI CREATOR DISCOVERY COPILOT 97.0`):** Rechaza con `HTTP 403` solicitudes de audiencia falsa, seguidores artificiales, posicionamiento sin auditoría, 4K o activación de transmisiones.
