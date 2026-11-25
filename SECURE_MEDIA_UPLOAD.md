# Motor de Carga Segura de Medios (`uploadMediaAsset`)

- Verifica magic bytes reales del buffer (`DNG/TIFF`, `JPG`, `PNG`, `WebP`, `MP4`) sin confiar en la extensión del navegador.
- Rechaza ejecutables (`.exe`, `.sh`, `.bat`, `.ps1`, `.php`, `.js`, `.msi`) y archivos falsificados registrando un trabajo `FALLIDO` sin afectar otros activos.
