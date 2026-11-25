# Medición de Latencia Extremo a Extremo (Escenario 7)

- `measureEndToEndLatency()` desglosa `capture + encode + ingest + network + distribution + buffer = totalE2eLatencyMs` y garantiza `rttConfusedWithE2e: false`.
