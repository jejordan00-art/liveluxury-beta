# Compatibilidad de Formatos RAW

- **DNG / TIFF RAW:** Magic bytes `49 49 2A 00` / `4D 4D 00 2A` validados en `CreatorMediaDamEngine` con preservación inmutable del original y pipeline sidecar no destructivo (`VALIDADO CON ARCHIVOS SINTÉTICOS`).
- **Decodificación Bayer completa (CR2, CR3, NEF, ARW, RAF, ORF, RW2):** `PENDIENTE DE LIBRERÍA` (requiere instalar `LibRaw`/`rawpy` en worker dedicado).
