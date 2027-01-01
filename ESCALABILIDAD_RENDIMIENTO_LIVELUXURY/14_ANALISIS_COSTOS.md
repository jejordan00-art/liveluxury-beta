# 14. Análisis de Costos (Sin Inventar Tarifas)

*(No se inventan precios ni consumos; los siguientes rubros requieren cotización formal antes de habilitar producción)*

| Rubro | Proveedor / Componente | Datos requeridos para presupuesto |
| --- | --- | --- |
| Cómputo y Balanceo | Cloud Run / Render | Tráfico mensual, `min-instances`, CPU/RAM por réplica |
| Base de Datos y Caché | Cloud SQL PG 16 + Memorystore Redis 7 | Tier HA, almacenamiento GB, IOPS, retención de backups |
| Streaming WebRTC / TURN | LiveKit SFU + `coturn` | Horas de transmisión simultánea 1080p y GB egress/relay TURN |
| KYC y Pagos | Sumsub/Veriff + CCBill/Segpay | Costo por verificación KYC y comisiones/underwriting |
| Correo y Observabilidad | SES/Postmark + Cloud Logging | Volumen mensual de correos y GB de retención de logs |
