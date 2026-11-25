# Análisis de Impacto del Negocio (BIA)

| Servicio | Criticidad | Impacto de Caída | RPO Objetivo | RTO Objetivo | Responsable |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Autenticación, MFA y Verificación 18+ | C0 | Crítico legal/seguridad (fail-closed obligatorio) | 60s | 300s | Platform Security |
| Financial Ledger USD (Fase 63) | C0 | Crítico contable (0 pérdida de asientos) | 0s | 300s | FinOps & Ledger Team |
| Streaming Ingest (OBS/WHIP/WebRTC) | C1 | Alto operativo (interrupción de salas) | 300s | 180s | Media Engineering |
| Chat y Moderación WebSockets | C2 | Medio operativo (sin bajar moderación) | 300s | 180s | Realtime Engineering |
| Recomendaciones y Analítica | C3 | Bajo (degradable de forma segura) | 3600s | 1800s | Growth & AI |
