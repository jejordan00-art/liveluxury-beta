# 12. Autoscaling y Balanceo

- **Configuración actual verificada:** `render.yaml` (`plan: free`, instancia única Docker). No hay configuración de Cloud Run autoscaling activa ni auditada en vivo (`PROD-01` -> `BLOCKED`).
- **Estrategia propuesta (pendiente de ejecución GCP):**
  - Cloud Run con `min-instances=1` (evitar cold starts en sesiones/WS), `concurrency=80` (ajustar tras medir con PG/Redis reales), y `max-instances` acotado por cuota de presupuesto y pool de Cloud SQL.
