# Especificación del Motor de Ranking y Puntuación

## 1. Factores y Ponderación del Algoritmo
- **Coincidencia Textual:** Hasta 100 puntos (Exacta: 100, Parcial: 80, Tag: 70, Bio: 40, Fuzzy Levenshtein: 50).
- **Emisión en Vivo:** +30 puntos de bonificación.
- **Coincidencia de Etiquetas:** +2 puntos por etiqueta coincidente.
- **Alineación de Idiomas:** +3 puntos por idioma declarado coincidente.
- **Calidad Técnica del Perfil:** +10 puntos por 4K, +10 puntos por hardware interactivo.
- **New Creator Fairness Boost:** +20 puntos para perfiles verificados en los últimos 14 días.
- **Transparencia Patrocinada:** +15 puntos para espacios publicitarios explícitamente etiquetados.
