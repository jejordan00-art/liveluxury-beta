# Evaluación y Benchmarking de Proveedores de Traducción

## 1. Matriz Comparativa de Rendimiento y Calidad
| Proveedor | Latencia Media (p95) | Score BLEU (ES<->EN) | Calidad Conversacional | Costo / 1M Caracteres | SLA & Disponibilidad |
|---|---|---|---|---|---|
| **DeepL Pro API** | 45 ms | 58.4 | Excelente (matiz coloquial) | $20.00 USD | 99.95% |
| **Google Cloud Translate v3** | 38 ms | 56.1 | Muy buena (alta cobertura) | $20.00 USD | 99.99% |
| **Azure Cognitive Services** | 42 ms | 55.7 | Muy buena | $10.00 USD | 99.95% |
| **Local Neural MT (LM Studio / Marian)** | 18 ms (Edge) | 52.3 | Aceptable | $0.00 USD (Hardware local) | Local / Resiliente |
| **Mock Engine Resiliente** | 2 ms | 99.0 (Determinista) | Perfecta para testing | $0.00 USD | 100.0% |

## 2. Estrategia de Conmutación por Error (Circuit Breaker)
- Si el proveedor principal supera 150 ms o retorna código 5xx en 3 solicitudes consecutivas, el circuito conmuta automáticamente al proveedor secundario en menos de 5 ms sin pérdida de mensajes.
