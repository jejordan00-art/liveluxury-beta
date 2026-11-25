# Importación y Validación de Video

- Valida magic bytes reales ISOBMFF (`ftyp` en offset 4..8 para `MP4`/`MOV`). Rechaza archivos con extensión `.mp4` pero cabecera corrupta/falsa.
