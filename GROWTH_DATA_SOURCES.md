# Fuentes de Datos del Ecosistema de Crecimiento

## 1. Orígenes de Datos Primarios
- **Sesiones WebRTC / WHIP / HLS:** Métricas de bitrate del codificador, fluctuación de red (jitter), pérdida de paquetes y latencia de entrega.
- **Eventos de Conexión y Latidos:** Identificadores anónimos de sesión (`sessionId`), hash truncado de IP y User-Agent para validación de concurrencia genuina.
- **Transacciones del Ledger Simulado:** Registro inmutable de propinas en tokens (1 TEST = $0.05 USD) acumuladas por sesión.
- **Interacciones de Chat:** Conteo de mensajes, participantes activos y cálculo de tasa de engagement sin almacenar texto confidencial.
- **Registro de Suscripciones y Seguidores:** Tablas de seguidores con marcas de consentimiento explícito (`optInConsent: true`) y tokens de desuscripción.
