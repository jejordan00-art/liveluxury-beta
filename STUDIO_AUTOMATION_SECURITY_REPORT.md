# Informe de Seguridad en Automatizaciones de Estudio

## 1. Pruebas de Seguridad Ejecutadas
- **Aislamiento Multi-Tenant:** Intentos de consultar o reservar salas de otro estudio devuelven error HTTP 403 / Access Denied.
- **Sanitización de Datos:** Prevención de inyección de scripts o SQL en títulos de tareas y notas de turnos.
- **Control de Acceso Criptográfico:** Verificación de firmas SHA-256 en entregables multimedia y contratos.
