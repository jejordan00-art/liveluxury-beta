# Reporte de Validación Segura de Carga de Archivos

- Bloqueo determinista de extensiones ejecutables peligrosas (`.exe`, `.sh`, `.bat`, `.ps1`, `.php`, `.js`, `.msi`).
- Límite de tamaño de 25 MB para cargas estáticas.
- Todos los archivos cargados se etiquetan explícitamente con `untrustedForAiInstructions: true` para prevenir prompt injection indirecto.
