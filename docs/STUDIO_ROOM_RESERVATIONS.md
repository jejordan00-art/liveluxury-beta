# Sistema de Reservas de Espacios y Cabinas del Estudio

## 1. Gestión de Cabinas
- Registro de salas con tipo (`BROADCAST_CABIN`, `VIP_LOUNGE`, `PHOTO_SET`, `PODCAST_STUDIO`), capacidad y equipamiento fijo.
- Estados de recurso: `AVAILABLE` (Libre), `RESERVED` (Asignado a turno futuro), `OCCUPIED` (En sesión activa) y `MAINTENANCE` (En reparación).
- Bloqueo automático ante conflictos y liberación inmediata al concluir la transmisión.
