# FASE 17: Especificación de Internacionalización y Control por Mercados

## 1. Objetivos del Módulo
- Proveer soporte multi-idioma de primer nivel para Español (`es`), Inglés (`en`) y Portugués (`pt`), con Español como idioma base.
- Garantizar cumplimiento estricto del geobloqueo por mercado: **Colombia (`CO`) es el único país habilitado** por defecto (Reglas 7 y 11).
- Ofrecer resolución determinista de idioma (vía parámetros, cabeceras `Accept-Language` o preferencia de perfil) y formateo cultural de créditos TEST y fechas.

## 2. Invariantes y Reglas de Geobloqueo
- **Mercado Exclusivo Colombia (`CO`)**:
  - Toda petición hacia funcionalidades protegidas (catálogo, streaming, chat, billetera, privados) valida el código de país.
  - Países distintos de `CO` son bloqueados preventivamente con código HTTP `403 GEO_BLOCKED_COUNTRY`.
  - La habilitación de nuevos mercados requiere configuración explícita (`enabledMarkets`) con aprobación administrativa/regulatoria formal previa.

## 3. Matriz de Internacionalización (i18n)
- **Idiomas Soportados**:
  - `es`: Español (Predeterminado, `es-CO`).
  - `en`: Inglés (`en-US`).
  - `pt`: Portugués (`pt-BR`).
- **Resolución de Idioma**:
  - Prioridad: Parámetro explícito de consulta (`?lang=`) > Preferencia guardada de usuario > Cabecera HTTP `Accept-Language` > Idioma por defecto (`es`).
- **Dominios de Traducción**:
  - `compliance`: Textos legales, advertencia de mayoría de edad +18 y restricción territorial.
  - `streaming`: Estados de emisión (EN VIVO, Cortina de privacidad, Transmisión finalizada).
  - `chat`: Mensajes de bienvenida, advertencias de moderación y silenciamiento.
  - `financial`: Saldo en billetera, propinas, facturación por minuto de privados y recargas simuladas (100% créditos TEST).

## 4. Criterios de Aceptación
- Motor puro `I18nEngine` con diccionarios tipados para `es`, `en` y `pt`.
- Control estricto de geobloqueo por mercado con bloqueo de países ajenos a Colombia.
- Formateadores culturales de números, créditos TEST y fechas según locale.
- Pruebas unitarias completas de traducción, fallback, geobloqueo y formateo.
