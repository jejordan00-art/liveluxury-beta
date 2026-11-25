# Matriz de Preparación por Entorno

| Entorno | Estado Real | Base de Datos | Streaming | Pagos |
|---|---|---|---|---|
| **Development** | Operativo | Local / Mock + SQL | Sintético | Sandbox |
| **Testing (CI)** | Operativo (1,300+ tests) | Aislada | Sintético | Sandbox |
| **Staging** | Operativo (`CONDITIONAL`) | Aislada | Sintético / OBS | Sandbox |
| **Production** | **BLOQUEADO (`NO-GO`)** | Pendiente aprovisionar | Pendiente SFU/TURN | `HARD_LOCKED 403` |
