# Arquitectura Técnica de Creator Live Growth 36.0

## 1. Topología del Sistema
El subsistema de crecimiento interactivo y analítica de audiencia opera en capas desacopladas:
- **Ingestion Layer (Heartbeat & Events):** Recibe latidos periódicos de espectadores, interacciones de chat y eventos de propinas con sanitización inmediata.
- **Verification & Deduplication Engine:** Detección de patrones bot (User-Agents automatizados, flood de pings <2s) y descarte en tiempo real.
- **Live Interaction Controller:** Orquesta metas de tokens, encuestas activas con restricción de un voto por usuario y recompensas de sala.
- **Schedule & Calendar Service:** Administra transmisiones programadas, suscripciones a alertas y conversión de zonas horarias.
- **Responsible Notification Dispatcher:** Filtra destinatarios con consentimiento opt-in activo y aplica límite de enfriamiento de 24 horas.
- **AI Growth Advisor (HITL):** Genera sugerencias operativas que requieren aprobación explícita de la modelo o su gestor autorizado.

## 2. Diagrama de Flujo de Eventos en Vivo
```mermaid
flowchart TD
    Viewer[Espectador / Navegador] -->|Latido / Ping 15s| Gate[Anti-Bot & Anti-Flood Filter]
    Gate -->|Válido / Real| MetricEngine[Verified Audience Aggregator]
    Gate -->|Sintético / Flood| Discard[Descarte & Log de Integridad]
    MetricEngine --> RealTime[Concurrencia Real & Tiempo Visto]
    Creator[Modelo Verificada] -->|Pre-Live Check| Assistant[Asistente Técnico & 18+ Gate]
    Assistant -->|Aprobado| LiveBroadcast[Transmisión en Vivo]
    LiveBroadcast --> GoalsPolls[Metas & Encuestas Moderadas]
    GoalsPolls --> PostReport[Post-Live Intelligence Report]
    PostReport --> Copilot[AI Creator Growth Copilot HITL]
```
