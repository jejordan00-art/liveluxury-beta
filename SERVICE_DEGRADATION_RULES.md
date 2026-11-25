# Reglas de Detección de Degradación de Servicios

- Distingue servicio degradado (aumento de latencia/errores) de caída total (circuit breaker `OPEN`).
- Registra fallos consecutivos por servicio (`recordServiceFailureForCircuitBreaker`).
