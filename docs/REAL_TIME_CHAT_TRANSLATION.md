# Traducción de Chat en Tiempo Real

## 1. Ciclo de Vida de un Mensaje de Chat Traducido
1. El usuario emite un mensaje en su idioma nativo.
2. El servidor calcula el hash determinista del mensaje y aplica el glosario de términos protegidos.
3. Se verifica la existencia en caché SHA-256.
4. Si no está en caché, se procesa en el motor neuronal y se registra en caché con TTL de 24 horas.
5. Se restaura el glosario y se verifica contra el motor de moderación multilingüe.
6. El mensaje se entrega con payload estructurado:
   - `id`: Identificador único criptográfico (`msg_...`).
   - `originalText`: Texto verbatim original.
   - `translatedText`: Texto traducido adaptado.
   - `sourceLanguage` / `targetLanguage`.
   - `glossaryApplied`: Términos que fueron protegidos.
   - `latencyMs`: Telemetría de latencia.
