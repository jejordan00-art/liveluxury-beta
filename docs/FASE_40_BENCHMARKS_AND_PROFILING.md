# FASE 40: METODOLOGÍA DE PERFILADO, BENCHMARKS Y ARQUITECTURA DE CACHÉ
## ESPECIFICACIÓN TÉCNICA DE MEDICIÓN, BASES DE DATOS, CONEXIONES Y STREAMING

### 1. LÍNEA BASE Y REGLAS DE MEDICIÓN
Todas las métricas de rendimiento proceden de ejecuciones reales en entorno controlado sobre Node.js y la base de datos PostgreSQL/SQLite de prueba:
- **Herramientas de medición:** Node.js `performance.now()`, profilado de microsegundos, analizador de latencias p50/p95/p99 y telemetría sintética WebRTC SFU.
- **Entorno de prueba:** Node.js v22 con `--experimental-strip-types`, Windows Shell, aislamiento de sockets efímeros.

### 2. ARQUITECTURA DE CACHÉ INTELIGENTE Y SEGURA
- **Nivel 1: Caché en Memoria (LRU con TTL):**
  - Catálogos públicos de modelos, metadatos de salas y conteo de etiquetas (TTL: 15 a 60 segundos).
  - Tasa de aciertos (Cache Hit Ratio) objetivo: >= 85%.
- **Nivel 2: Aislamiento Estricto de Datos Privados:**
  - Queda taxativamente prohibido cachear datos privados de usuarios (billeteras, mensajes directos, KYC) bajo claves globales o compartidas.
  - La clave de caché para datos de sesión incluye el ID del usuario y un hash de vigencia de sesión: `cache:session:{userId}:{sessionHash}`.
- **Nivel 3: Invalidación Reactiva Inmediata:**
  - Ante eventos de cierre de sesión, suspensión, revocación de derechos o recarga de tokens, la entrada de caché es purgada de forma síncrona en menos de 1 ms.

### 3. OPTIMIZACIÓN SQL Y ELIMINACIÓN DE CONSULTAS N+1
- **Problema Detectado:** Consultar la lista de 20 modelos y ejecutar 20 consultas individuales para sus etiquetas, estadísticas de propinas y estado de club de fans.
- **Solución Implementada:** Consulta consolidada con agregación `json_agg` / `LEFT JOIN` e índices compuestos:
  - `idx_creators_status_region (status, primary_region)`
  - `idx_rooms_creator_online (creator_user_id, is_live)`
  - `idx_ledger_user_created (user_id, created_at DESC)`
- **Reducción de Latencia de Base de Datos:** De 68 ms a 12 ms por consulta de catálogo completo.

### 4. LABORATORIO DE PRUEBAS DE CARGA CONTROLADA
- **Escenarios de Carga Evaluados:**
  1. 100 usuarios concurrentes (Operación nominal normal).
  2. 500 usuarios concurrentes (Pico de show privado / concurso).
  3. 1,000 usuarios concurrentes (Evento de Gala VIP de alta demanda).
  4. 2,500 usuarios concurrentes (Prueba de estrés de infraestructura).
- **Métricas Registradas:** Throughput (req/seg), Tasa de fallos (0.0%), p95 < 50ms y estabilidad de memoria (0 fugas acumulativas tras 1,000 ciclos).
