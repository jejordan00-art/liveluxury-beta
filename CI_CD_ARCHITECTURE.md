# CI/CD Master Architecture & Pipeline 31.0

- Pipeline automatizado que ejecuta `npm test` y el runner de pruebas de Python en cada pull request.
- Bloqueo estricto de despliegues si la suite detecta fallos o degradación de cobertura.
