# Estados del Ciclo de Vida de Ejecución de Flujos

## 1. Máquina de Estados
- `PENDING`: Flujo registrado en cola de despacho.
- `IN_PROGRESS`: Evaluando condiciones y ejecutando acciones secuenciales.
- `WAITING_APPROVAL`: Flujo pausado a la espera de la firma de un revisor humano acreditado.
- `SUCCESS`: Todas las acciones configuradas se completaron satisfactoriamente.
- `PARTIAL`: Se ejecutaron algunas acciones pero una no crítica falló de forma controlada.
- `FAILED`: El flujo no superó las condiciones lógicas o encontró un error de autorización.
- `CANCELLED`: Interrumpido manualmente por un administrador o revocado por la creadora.
