# Reglas de Validación de Flujos de Trabajo

## 1. Verificaciones Previas a la Activación
Antes de que un workflow pase a estado `ACTIVE`, el motor valida:
1. **Compatibilidad de Parámetros:** Que las acciones cuenten con los identificadores requeridos (`roomId`, `equipmentIds`).
2. **Detección de Ciclos (Anti-Loop):** Garantiza que una acción no emita un evento que dispare recursivamente el mismo flujo.
3. **Comprobación de Permisos de Tenant:** Valida que el flujo pertenezca al estudio titular y no intente invocar recursos externos.
4. **Guardarraíl Financiero:** Bloquea de forma irrevocable cualquier intento de configurar acciones que involucren balances de tokens o dinero real.
