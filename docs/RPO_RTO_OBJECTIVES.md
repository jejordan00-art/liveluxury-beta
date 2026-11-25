# Gestión de Objetivos RPO y RTO (Objetivo vs Medido)

- Se separan estrictamente los **objetivos aprobados** (`rpoObjectiveSeconds`, `rtoObjectiveSeconds`) de los **resultados medidos** (`rpoMeasuredSeconds`, `rtoMeasuredSeconds`).
- Ningún servicio declara un RTO/RPO medido si no se ha ejecutado una prueba real de restauración en entorno aislado.
