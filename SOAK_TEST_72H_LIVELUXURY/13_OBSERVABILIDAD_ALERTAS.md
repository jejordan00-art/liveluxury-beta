# 13. Observabilidad y Alertas

- **Umbrales propuestos (pendientes de aprobación en staging/prod):**
  - 5xx > `1%` (`5 min`), `p95` > `250ms` sostenido, crecimiento monotónico de `RSS`/`heapUsed` > `30%` sin liberación GC tras enfriamiento, fallos repetidos `401`/`403`.
- **Medido en sonda de 9 s:** `RSS` `248.3 -> 297.1 -> 304.5 MB`, `heapUsed` `92.4 -> 110.5 -> 122.1 MB` (crecimiento inicial esperado de calentamiento V8 en 9 s; insuficiente para descartar fugas a 72 h).
- **Alertas en Cloud Monitoring:** **`BLOCKED`** (`PROD-01`).
