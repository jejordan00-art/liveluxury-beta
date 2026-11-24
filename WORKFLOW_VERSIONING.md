# Control de Versiones de Flujos de Trabajo

## 1. Gobernanza de Cambios
- Toda modificación en la definición de un flujo incrementa automáticamente su campo `version` (ej. v1 -> v2).
- Las ejecuciones en curso preservan la versión con la que fueron instanciadas, evitando inconsistencias durante transiciones operativas.
- Registro inmutable de fecha, autor del cambio y descripción justificada de la actualización.
