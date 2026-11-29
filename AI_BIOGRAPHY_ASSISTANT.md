# Asistente IA Supervisado de Redacción y Traducción de Biografías
**Archivo:** `AI_BIOGRAPHY_ASSISTANT.md`  
**Fase:** 99 — AI Platform Advanced Creator Profile Builder, Social Discovery & Personalized Public Presence Center 80.0 (`D237`)  
**Motor Canónico:** [creator-profile-engine.ts](file:///d:/proyectos/webcams/apps/api/src/creator-profile/creator-profile-engine.ts) (`CreatorPublicProfileCenterEngine`)  

## 1. Propósito Ejecutivo
Mejora ortografía, estructura y tono únicamente a partir del borrador declarado por la modelo (`inventedBiographicalFacts = false`) y exige clic explícito en `Aprobar Sugerencia IA` antes de aplicarse.

## 2. Garantías de Privacidad, Derechos, Multimedia y Condiciones Heredadas
- **Identidad legal y ubicación protegidas:** la bóveda de verificación legal permanece separada del perfil público (`exposesLegalIdentityOrPrivateMetadata = false`) y toda imagen procesada depura coordenadas GPS y EXIF privado (`gpsStripped = true`).
- **Seguridad multimedia y de enlaces:** inspección de firma binaria real (*magic bytes*) bloqueando ejecutables camuflados (`HTTP 422`), control de derechos/consentimiento de co-participantes (`HTTP 403`) con revocación inmediata y enlaces sociales restringidos a `https://` en lista blanca.
- **Condiciones heredadas intactas:** `broadcast_enabled = false` (`HTTP 403`), tope de emisión `1920×1080` (`1080p`), botón `LiveLuxury` hacia Inicio, `#floating-pip-window`, diagnóstico de conexión y cero mutación de saldos o ledger (`financialMutationsFromProfile = 0`).

## 3. Endpoints Canónicos Verificados
- `GET /api/v1/creator-profile/overview`, `/editor`, `/public`, `/seo` y `/discover`
- `POST /api/v1/creator-profile/profiles`, `/builder`, `/lifecycle` y `/follow`
- `POST /api/v1/creator-profile/avatar-cover`, `/photos`, `/photos/reorder`, `/videos` y `/media/revoke`
- `POST /api/v1/creator-profile/social-links`, `/schedule`, `/bio-assistant`, `/copilot` y `/broadcast-attempt` (`403`)
- `GET /api/v1/creator-profile/demonstration` (`28/28` escenarios aprobados)
