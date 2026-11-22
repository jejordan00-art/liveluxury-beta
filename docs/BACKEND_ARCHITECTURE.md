# Backend Architecture 31.0 — Node.js Standard Engine & Domain Separation

## 1. Núcleo HTTP y Enrutamiento Nativo
El backend opera sobre Node.js utilizando el estándar nativo `--experimental-strip-types`, permitiendo la ejecución directa de archivos TypeScript sin transpiladores intermedios pesados.

- **Servidor:** HTTP estándar de Node.js con control estricto de buffers (límite máximo de 1 MB por payload).
- **Controladores Montados:** 18 controladores modulares que exponen más de 120 endpoints RESTful.
- **Inyección de Dependencias y Singletons:** Motores de dominio instanciados de forma determinista para garantizar estado consistente en memoria y sincronización con PostgreSQL/SQLite.
- **Microservicio IA Aislado:** Integración HTTP/REST con el servicio Python en `apps/ai-service`, garantizando que la computación pesada de IA no bloquee el bucle de eventos del streaming o transacciones financieras.
