# Esquema de Preferencias de Idioma de Usuario y Accesibilidad

## 1. Atributos del Perfil Lingüístico
- `readingLanguage`: Idioma en el que el usuario prefiere recibir los mensajes del chat y las notificaciones.
- `writingLanguage`: Idioma nativo en el que el usuario redacta sus mensajes.
- `interfaceLanguage`: Idioma de los menús, botones y componentes de la UI.
- `autoTranslateChat`: Bandera booleana para traducir automáticamente los mensajes entrantes foráneos.
- `showOriginalToggle`: Permite alternar entre el texto traducido y el original con un solo clic.
- `liveCaptionsEnabled`: Activación voluntaria de subtitulado en vivo en la ventana del reproductor.
- `preferredCaptionLanguage`: Idioma destino para los subtítulos en tiempo real.

## 2. Parámetros de Accesibilidad Visual (WCAG 2.2 AA / AAA)
- `fontSizePx`: Escala de 14px a 32px (predeterminado 18px-20px).
- `contrastRatio`: Relación de contraste mínima de 7.0:1 (supera el estándar AA de 4.5:1).
- `theme`: Opciones de alto contraste (`high_contrast_yellow`, `white_on_dark`, `neon_subtitles`, `classic_black`).
