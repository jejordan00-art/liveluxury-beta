# Automated Bug Discovery & Reproduction Register 32.0

## Defecto Controlado Auditado
- **ID:** `BUG-INTEL-001`
- **Título:** Manejo defensivo de payload nulo en notificación de propinas en sala.
- **Síntoma:** Error potencial ante desconexión abrupta si el mensaje opcional llega nulo.
- **Causa Raíz:** Falta de operador de encadenamiento opcional en la desestructuración de evento WebSocket.
- **Corrección Generada:** `const msg = payload?.message ?? '';`
- **Estado:** Reproducido y parcheado en rama aislada `fix/ai-maintenance-bug-intel-001`.
