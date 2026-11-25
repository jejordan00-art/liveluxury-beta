# Política de Diseño Seguro de Experimentos

- Todo experimento exige hipótesis, métrica primaria, métricas guardrail y aprobación humana.
- **Bloqueo Estricto (`Escenario 7`):** Cualquier experimento que afecte edad 18+, consentimiento, privacidad o seguridad es rechazado con `403 UNSAFE_EXPERIMENT_REJECTED`.
