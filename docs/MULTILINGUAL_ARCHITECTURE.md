# Arquitectura Global del Hub de Comunicación Multilingüe 38.0

## 1. Topología del Sistema
El sistema opera en una arquitectura desacoplada de alto rendimiento distribuida en capas:
1. **Edge Ingestion Layer:** Enrutamiento de mensajes y paquetes de audio mediante WebSockets y WebRTC.
2. **Language Detection & Token Masking:** Normalización NFD, detección estadística/script y enmascaramiento con tokens de glosario.
3. **Multi-Provider Neural Translation Bus:** Enrutamiento balanceado hacia DeepL, Google Translate v3, Azure Cognitive o modelos locales.
4. **Deterministic Hash Cache:** Caché SHA-256 en memoria para reutilización instantánea de frases comunes (hit rate > 45%).
5. **Token Unmasking & Sanitization:** Restauración exacta de términos de marca y nombres de creadoras.
6. **Cross-Language Safety & Moderation:** Inspección profunda de texto original y traducido antes de la entrega final.
7. **Client Distribution Layer:** Emisión selectiva a cada cliente según sus preferencias individuales de lectura.

```mermaid
flowchart TD
    Sender[Emisor / Creadora o Espectador] --> LangDetect[Detector de Idioma y Normalizador]
    LangDetect --> Masking[Glosario: Token Masking]
    Masking --> CacheCheck{¿Existe en Caché SHA-256?}
    CacheCheck -- Sí --> CacheHit[Recuperación Inmediata 1ms]
    CacheCheck -- No --> ProviderBus[Multi-Provider Translation Bus]
    ProviderBus --> Unmasking[Token Unmasking & Restauración]
    CacheHit --> Unmasking
    Unmasking --> ModCheck[Moderación Multilingüe Cruzada]
    ModCheck -- Aprobado --> Broadcast[Emisión a Clientes con Preferencias]
    ModCheck -- Bloqueado --> AlertTS[Bloqueo & Alerta a Trust & Safety]
```
