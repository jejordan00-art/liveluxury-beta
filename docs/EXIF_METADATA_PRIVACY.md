# Privacidad de Metadatos EXIF y Eliminación de GPS

- En `createNonDestructiveEditVersion(..., forPublicExport: true)`, fuerza `gpsStripped: true` y `privateExifRemoved: true` por defecto para no exponer ubicaciones privadas.
