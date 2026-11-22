# Codebase Intelligence Architecture 32.0

## 1. Arquitectura del Sistema
El subsistema de inteligencia de código opera como una capa analítica no intrusiva integrada directamente en el backend de Node.js (`apps/api/src/codebase-intel`) en coordinación con el microservicio de IA en Python (`apps/ai-service`).

- **Indexador Semántico:** Mapea funciones, interfaces, clases y tablas en un grafo de relaciones dirigidas.
- **Sandbox de Permisos:** 5 tiers estrictos (Observación, Propuesta, Desarrollo Aislado, Ejecución de Tests, Acciones Sensibles).
- **Protección Anti-Inyección de Prompts:** Trata todo comentario de código, mensaje de commit, issue o entrada externa como datos inertes, evitando su ejecución como instrucciones de control.
- **Flujo Git No Destructivo:** Las correcciones siempre se preparan en ramas secundarias prefijadas (`fix/ai-maintenance-*`) sin alterar la rama principal (`master`) ni producción directamente.
