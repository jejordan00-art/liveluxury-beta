# Registro de Acciones Disponibles del Flujo de Trabajo

## 1. Acciones Operativas Soportadas
- `RESERVE_ROOM`: Bloquea temporalmente una cabina o set de transmisión en el calendario del estudio.
- `RESERVE_EQUIPMENT`: Asigna cámaras, micrófonos, luces e interfaces a un turno específico.
- `CREATE_TASK`: Inserta una tarea operativa en el tablero Kanban del estudio.
- `CREATE_TECHNICAL_CHECKLIST`: Genera una lista de verificación pre-transmisión (cámara, audio, bitrate, red).
- `SEND_AUTHORIZED_REMINDER`: Envía un recordatorio formal a través de canales opt-in autorizados.
- `REQUEST_HUMAN_APPROVAL`: Pausa el flujo y solicita confirmación a un supervisor autorizado.
- `DISPATCH_MAINTENANCE_TICKET`: Notifica al equipo de soporte técnico sobre incidencias de hardware.
- `RELEASE_RESOURCES`: Restaura cabinas y equipos a estado `AVAILABLE` al culminar el turno.
- `GENERATE_OPERATIONAL_SUMMARY`: Elabora un resumen administrativo de la jornada sin almacenar contenido audiovisual privado.
