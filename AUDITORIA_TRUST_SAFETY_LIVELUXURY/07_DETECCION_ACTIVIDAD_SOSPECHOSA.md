# 07 — Detección de Actividad Sospechosa

- `recordAuthFailureAndDetectAnomaly`: detecta ráfagas de fallos (`>= 5` intentos) activando desafío step-up proporcional.
- `EmailQueueAndSecurityService`: rate limit (`429`) en recuperación de contraseña sin revelar existencia de cuentas (`202`).
- **Principio de no discriminación:** No se bloquean usuarios legítimos únicamente por IP o dispositivo sin evidencia de abuso.
