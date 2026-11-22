# Motor de Huellas Digitales Criptográficas y Perceptuales
## Fase 53 — LiveLuxury Digital Rights Shield

- **Hash Criptográfico SHA-256**: Detección de duplicados idénticos a nivel de bit.
- **Perceptual Hash (pHash)**: Hash de 64 bits insensible a cambios de compresión JPEG/WebP, pequeños recortes o ajustes de brillo.
- **Métrica de Distancia de Hamming**:
  - Distancia 0: Coincidencia idéntica (100%).
  - Distancia 1-3: Derivado recortado o re-escalado sospechoso (>80%).
  - Distancia > 6: Falso positivo probable (<60%).\n