# Fase 38 — Motor de Políticas por Destino, Cumplimiento y Seguridad OAuth 2.0

### 1. Motor de Políticas de Destino (Destination Policy Engine)
El motor evalúa automáticamente cada publicación antes de encolarla o permitir su envío:
- **Clasificación del Medio**:
  - `EXPLICIT_ADULT_18+`: Desnudez explícita o contenido erótico. Autorizado **únicamente** en `OWN_PLATFORM` (LiveLuxury) y áreas protegidas con Age Gate. Terminantemente bloqueado para canales sociales externos.
  - `TEASER_CLEAN_18+`: Video o fotografía sensual/artística sin desnudez ni actos explícitos. Permitido en perfiles de modelos, y sujeto a revisión estricta en canales externos con etiquetado de edad apropiado.
  - `GENERAL_PROMOTIONAL`: Anuncios de transmisiones, horarios, eventos y contenido de estilo de vida sin enlaces directos a actos sexuales.
  - `EDUCATIONAL`: Tutoriales de OBS Studio, iluminación, maquillaje o configuración de audio RNNoise.

### 2. Matriz de Cumplimiento por Canal Externo
| Canal | API Oficial | Política Adulta / Desnudez | Estado de Publicación |
|---|---|---|---|
| **LiveLuxury (Propia)** | Nativa Interna | 100% Permitido bajo Ley 679/USC 2257 | **VERIFICADO & ACTIVO** |
| **Sitio Propio del Modelo** | Webhook / Headless | 100% Permitido bajo consentimiento | **VERIFICADO & ACTIVO** |
| **YouTube** | YouTube Data API v3 | Prohibido contenido sexual explícito | **SOLO CONTENIDO EDUCATIVO / TEASERS APTOS** |
| **Instagram / Meta** | Instagram Graph API | Prohibida desnudez y servicios adultos | **SOLO FOTOS EDITORIALES / LIFESTYLE** |
| **TikTok** | Content Posting API | Prohibida desnudez y promoción adulta | **SOLO TUTORIALES / ESTILO DE VIDA LIMPIO** |
| **Pinterest** | Pinterest API v5 | Prohibido contenido para adultos | **SOLO DISEÑO / BRAND KITS** |

### 3. Seguridad de Conexión OAuth 2.0
- Autenticación exclusivamente a través de los flujos oficiales de OAuth 2.0 con PKCE.
- Los tokens de acceso se almacenan cifrados con AES-256 en bóvedas seguras.
- Queda terminantemente prohibido solicitar contraseñas personales de redes sociales a las modelos.
- Revocación en 1 clic desde el Centro de Autonomía de la Modelo.
