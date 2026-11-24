# Motor de Detección de Idioma y Análisis de Script

## 1. Pipeline de Detección
1. **Detección por Bloques Unicode de Script:**
   - CJK (`\u4E00-\u9FFF`) -> Chino (`zh`)
   - Hiragana / Katakana (`\u3040-\u30FF`) -> Japonés (`ja`)
   - Hangul (`\uAC00-\uD7AF`) -> Coreano (`ko`)
   - Árabe (`\u0600-\u06FF`) -> Árabe (`ar`)
   - Cirílico (`\u0400-\u04FF`) -> Ruso (`ru`)
2. **Detección Estadística de N-gramas para Script Latino:**
   - Tokenización y descarte de acentos (NFD normalization).
   - Coincidencia con diccionarios de alta frecuencia (palabras funcionales: artículos, preposiciones, pronombres).
   - Cálculo de vector de frecuencias relativas y puntaje de confianza normalizado entre 0.0 y 1.0.
3. **Umbrales y Fallback:**
   - Mensajes con confianza >= 0.70 se consideran confiables.
   - Mensajes muy breves o ambiguos (e.g. "ok", "cool") utilizan el `writingLanguage` configurado por el remitente.
