# Validación y Detección de Conflictos de Horario

## 1. Tipos de Conflictos Auditados
- `CREATOR_UNAVAILABLE`: Intento de asignar un turno a una modelo que ya tiene otra sesión en ese intervalo o está en fecha bloqueada.
- `ROOM_OCCUPIED`: Intento de reservar una cabina que ya se encuentra asignada a otro turno en el mismo estudio.
- `EQUIPMENT_RESERVED`: Intento de asignar una cámara, micrófono o luz que está comprometida en otra sala.
- `OVERLAPPING_SHIFT`: Turnos con horarios inconsistentes (hora de fin menor o igual a hora de inicio).
