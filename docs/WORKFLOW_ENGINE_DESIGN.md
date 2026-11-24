# Diseño del Motor de Automatización de Procesos (BPM)

## 1. Principios de Diseño
- **Desacoplamiento de Definición y Ejecución:** Las plantillas de flujos (`WorkflowDefinition`) se versionan de forma independiente de las instancias de ejecución (`WorkflowExecutionLog`).
- **Idempotencia Transaccional:** Cada ejecución genera un `executionId` criptográfico único que previene la duplicación de reservas o tareas ante reintentos.
- **Cero Ejecución Financiera Autónoma:** Los flujos administrativos tienen estrictamente prohibido debitar, transferir, acreditar fondos o alterar comisiones en el Ledger inmutable.
- **Protección contra Ciclos Infinitos:** Límite máximo de recursión y timeout estricto de ejecución (5 segundos por paso).
