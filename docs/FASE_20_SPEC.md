# FASE 20: Especificación de IA para Traducción Opt-In y Asistente de Creadores

## 1. Objetivos del Módulo
- Proveer traducción de chat en tiempo real de carácter estrictamente **opt-in** (voluntaria) para espectadores y creadores entre Español (`es`), Inglés (`en`) y Portugués (`pt`).
- Ofrecer un asistente creativo para modelos/creadores que genere sugerencias no explícitas de títulos de transmisión, biografías artísticas de perfil y mensajes de bienvenida.
- Establecer salvaguardas éticas inviolables: **cero contenido pornográfico explícito, vulgar o ilegal en las sugerencias generadas por la IA**.
- Implementar caché de traducciones en memoria para optimizar tokens y latencia, con degradación elegante a plantillas locales.

## 2. Invariantes de Negocio y Privacidad
- **Traducción Opt-In Voluntaria**:
  - La traducción automática jamás se impone por defecto. Cada usuario (creador o espectador) debe activarla voluntariamente en su configuración (`enabled: true`, `targetLocale: 'es' | 'en' | 'pt'`).
  - Si un usuario no ha optado por traducir, los mensajes se entregan en su idioma original sin intermediación del modelo.
- **Sugerencias Creativas No Explícitas**:
  - El asistente de creadores genera textos profesionales, sugerentes, glamurosos o lúdicos, pero tiene prohibido redactar términos sexuales explícitos, groseros, alusiones a menores o información de contacto externo.
  - Toda sugerencia pasa por un filtro de saneamiento previo y posterior antes de ser mostrada a la creadora.
- **Degradación Elegante (Resiliencia sin Bloqueo)**:
  - Si el microservicio de IA está apagado, en circuit-breaker o supera el timeout de 500 ms:
    - La traducción devuelve el texto original intacto con indicador `fallbackUsed: true`.
    - El asistente de creadores entrega plantillas creativas estáticas pre-aprobadas según el tono seleccionado.

## 3. Taxonomía de Tonos del Asistente
- `FRIENDLY`: Cálido, amigable, acogedor, ideal para charlar y socializar.
- `GLAMOROUS`: Elegante, sofisticado, nocturno, estilizado.
- `MYSTERIOUS`: Enigmático, curioso, intrigante.
- `PLAYFUL`: Alegre, dinámico, divertido.
- `PROFESSIONAL`: Formal, cortés, enfocado en shows artísticos y danza.

## 4. Criterios de Aceptación
- Motor `AiAssistantEngine` en NestJS con gestión de opt-in y caché.
- Traducción determinista con fallback al idioma original si la IA falla.
- Generador de sugerencias para creadores (`BIO`, `STREAM_TITLE`, `WELCOME_MESSAGE`) con bloqueo estricto de contenido explícito.
- Suite de pruebas unitarias verificadas con 100% de éxito.
