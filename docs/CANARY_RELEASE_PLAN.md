# Plan de Despliegues Canary

- Flujo: Versión Aprobada -> Grupo Controlado -> Métricas SLI/SLO -> Validación -> Expansión Humana o Rollback. Bloqueo automático de expansión ante incidentes P0/P1 (`ROLLBACK_REQUIRED`).
