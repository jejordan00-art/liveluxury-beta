# Diccionario Maestro de Métricas de Negocio (Fase 52)

| Métrica | Identificador | Fórmula / Definición | Unidad | Frecuencia |
| :--- | :--- | :--- | :--- | :--- |
| **Gross Processed Volume (GTV)** | `FIN_GTV` | Suma bruta de compras de tokens ($0.05/TK) | USD ($) | Tiempo Real |
| **Net Platform Revenue** | `FIN_NET_REV` | Comisión efectiva de plataforma (20% de consumo) | USD ($) | Tiempo Real |
| **Creator Liability (Payout Pool)** | `FIN_CREATOR_LIAB` | Saldo acumulado por creadoras (80% de consumo) | USD ($) | Tiempo Real |
| **Deferred Revenue Liability** | `FIN_DEFERRED_REV` | Tokens en billetera de espectadores sin gastar | USD ($) | Tiempo Real |
| **Egress Bandwidth Cost** | `FIN_EGRESS_COST` | GB transferidos * $0.012 USD/GB | USD ($) | Horario |
| **Storage Unit Cost** | `FIN_STORAGE_COST` | GB almacenados en Vault * $0.015 USD/GB-mes | USD ($) | Mensual |
| **Streaming Cost per Hour** | `UNIT_STREAM_HOUR` | Bitrate emisor (4.5 Mbps) * 3600s * $0.012/GB | USD/h | Por Sesión |
| **Viewer-Hour Unit Cost** | `UNIT_VIEWER_HOUR` | Bitrate medio (2.2 Mbps) * 3600s * $0.012/GB | USD/h | Por Sesión |
| **Contribution Margin** | `FIN_CONTRIB_MARGIN` | (Ingreso Neto - Costos Variables) / Ingreso Neto | Porcentaje | Mensual |
| **Break-Even Volume** | `FIN_BREAK_EVEN` | Costos Fijos ($309.50) / Margen Neto ($0.01/TK) | Tokens / USD | Mensual |\n