# Estrategia de Caché e Invalidación Reactiva

## 1. Política de Caché
- Almacenamiento en memoria de respuestas comunes con TTL de 30 segundos.
- Clave de caché basada en hash MD5/SHA-256 de parámetros de búsqueda normalizados.

## 2. Invalidación Inmediata por Eventos Críticos
- Inicio/fin de transmisión: Purga de caché en < 1 ms.
- Suspensión de cuenta: Purga instantánea absoluta de caché y del índice en memoria para evitar ventanas de exposición de perfiles sancionados.
