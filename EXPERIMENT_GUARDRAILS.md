# Métricas de Protección (Experiment Guardrails)

- Si la tasa de errores técnicos en la variante B excede `guardrailMaxErrorRate`, el motor detiene inmediatamente el experimento (`HALTED_GUARDRAIL_BREACH`) y bloquea nuevas asignaciones.
