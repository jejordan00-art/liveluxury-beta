# Seguridad y Privacidad en la Traducción de Mensajes Privados

## 1. Principios de Blindaje en Sesiones VIP y Shows Privados
- **Cero Persistencia No Autorizada:** Las traducciones en salas privadas se procesan en memoria volátil efímera y no se almacenan en bases de datos de entrenamiento de IA.
- **Opción de Ephemeral Buffers:** Los usuarios pueden activar `ephemeralOnly: true` para que los mensajes traducidos se destruyan tan pronto como el destinatario confirme la recepción.
- **Aislamiento Criptográfico:** Cada sala privada utiliza claves de transporte TLS 1.3 con secreto hacia adelante perfecto (PFS).
- **No Invasión de la Privacidad:** No se genera transcripción ni almacenamiento de audio de privados a menos que exista consentimiento mutuo firmado y reporte de seguridad abierto.
