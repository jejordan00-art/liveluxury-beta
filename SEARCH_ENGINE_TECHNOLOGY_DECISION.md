# Decisión Tecnológica del Motor de Búsqueda

## 1. Evaluación de Alternativas
- **Opción A (Sistemas Externos Complejos - Elasticsearch / OpenSearch):** Requieren clústeres JVM dedicados, alto consumo de RAM (>2GB) y costos operacionales no justificados para el volumen actual.
- **Opción B (Meilisearch / Typesense):** Motores rápidos pero agregan un daemon externo adicional y complejidad de despliegue.
- **Opción C (PostgreSQL Full Text Search + Motor en Memoria Trie/BM25 Indexado - SELECCIONADA):**
  - Cero dependencias externas pesadas.
  - Latencia ultra-baja (<10ms).
  - Integración nativa con las transacciones ACID y el Ledger inmutable.
  - Sincronización reactiva inmediata sin eventual consistency retrasada.
