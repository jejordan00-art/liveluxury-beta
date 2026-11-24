# Arquitectura de Reconocimiento de Voz (ASR / STT) en Vivo

## 1. Flujo de Procesamiento de Audio
1. **Captura de Flujo WebRTC:** El track de audio de la creadora se procesa en fragmentos temporales de 1.5 a 3.0 segundos.
2. **Filtro de VAD (Voice Activity Detection):** Descarta silencios o música de fondo sin voz inteligible para ahorrar cómputo.
3. **Validación de Consentimiento Activo:** El motor verifica `creatorConsent === true`. Si es falso, el fragmento se descarta de inmediato sin procesarse.
4. **Motor ASR (Whisper Streaming / Deepgram Nova-2 / Google Speech):** Genera la transcripción en texto plano y calcula puntaje de confianza.
5. **Segmentación y Timestamps:** Asigna `timestampStartMs` y `timestampEndMs` para sincronización exacta en el reproductor.
