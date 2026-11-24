# Contratos de Eventos del Hub Multilingüe

## 1. Eventos Canónicos de la Arquitectura
```json
{
  "event": "CHAT_MESSAGE_TRANSLATED",
  "payload": {
    "messageId": "msg_9f82ab7c10d2",
    "roomId": "room_lux_01",
    "senderId": "creator_val_01",
    "senderStageName": "Valentina Luxe",
    "originalText": "¡Hola a todos!",
    "translatedText": "Hello everyone!",
    "sourceLanguage": "es",
    "targetLanguage": "en",
    "confidence": 0.98,
    "provider": "DEEPL_PRO",
    "latencyMs": 28,
    "timestamp": "2026-11-23T23:30:00.000Z"
  }
}
```

```json
{
  "event": "LIVE_CAPTION_EMITTED",
  "payload": {
    "segmentId": "cap_4b1a82e99f01",
    "streamId": "room_lux_01",
    "timestampStartMs": 12000,
    "timestampEndMs": 16500,
    "originalTranscript": "Gracias por los tokens y el apoyo",
    "translatedCaptions": {
      "en": "Thank you for the tokens and the support",
      "pt": "Obrigada pelos tokens e pelo apoio"
    },
    "accessibility": {
      "contrastRatio": 8.5,
      "tag": "[CC]"
    }
  }
}
```
