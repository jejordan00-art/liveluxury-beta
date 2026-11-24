# Arquitectura de Adaptadores de Proveedores y Conmutación

## 1. Patrón Adapter y Circuit Breaker
- Interfaz común `ITranslationProvider` desacopla los endpoints REST y WebSockets de la implementación concreta.
- Permite conectar proveedores comerciales externos (DeepL, Google, Azure) y proveedores open-source / locales en hardware dedicado (LM Studio con MarianMT / Llama-3-Instruct-8B-Q4) sin alterar la lógica de negocio.
