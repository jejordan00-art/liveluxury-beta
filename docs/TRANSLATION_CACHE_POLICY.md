# Política de Caché Determinista de Traducciones

## 1. Algoritmo de Hashing
La clave de caché se calcula de manera determinista:
`key = SHA256(sourceLanguage + ":" + targetLanguage + ":" + normalizedMaskedText)`

## 2. Parámetros de Retención (TTL)
- **Frases de Chat Comunes (e.g. saludos, agradecimientos):** TTL de 7 días.
- **Subtítulos y Transcripciones de Audio:** TTL de 24 horas.
- **Textos Específicos de Glosario:** Se invalidan inmediatamente cuando se actualiza el término en el glosario.
- **Tasa de Acierto Proyectada:** 48.6% en transmisiones en vivo masivas, reduciendo costos de API en casi un 50%.
