# Matriz Maestra de Ingeniería Inversa: 5 Plataformas Internacionales
**Plataformas Analizadas:**
1. **Chaturbate** (`https://chaturbate.com/`)
2. **CamSoda** (`https://www.camsoda.com/es`)
3. **Stripchat** (`https://es.stripchat.com/`)
4. **MyFreeCams (MFC)** (`https://www.myfreecams.com/#Homepage`)
5. **XLoveCam** (`https://www.xlove.com/es/`)

*Fecha de Actualización:* Noviembre 2026  
*Auditoría:* Arquitectura de Software, Seguridad, Streaming WebRTC/OBS, Base de Datos PostgreSQL y UX/UI Midnight Violet  

---

## 1. Matriz Comparativa Exhaustiva de Funcionalidades

| # | Plataforma | Funcionalidad Observada | Descripción del Comportamiento | Rol de Usuario | Evidencia Pública | Requerimientos Técnicos | Complejidad | Prioridad | Clasificación | Mejora Propuesta para LiveLuxury | Estado en el Proyecto |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | **Chaturbate** | Apps & Bots de Sala (Spin the Wheel, Roll-the-Dice) | Mini-aplicaciones en sala que automatizan recompensas y tiran dados/ruletas al recibir tokens exactos. | Modelo / Espectador | Avisos de chat coloreados, comandos `/wheel` y `/dice`. | Backend WebSocket + Ledger transaccional. | Media | Alta | VERIFICADA | Feedback visual animado en el reproductor + anuncio multilingüe en chat. | **FUNCIONAL** (`engagement-apps.ts`) |
| 2 | **Chaturbate** | Galería PPV con Desbloqueo Dual | Fotos y videos con compra individual en tokens o acceso libre para suscriptores del Club de Fans. | Espectador / Modelo | Candado 🔒 con etiqueta doble `35 FICHAS` o `CLUB DE FANS`. | Almacenamiento seguro compatible S3 + validación RBAC. | Media | Alta | VERIFICADA | Criptografía en reposo y purga automática de metadatos GPS EXIF. | **FUNCIONAL** (`media-sanitizer.ts`) |
| 3 | **Chaturbate** | Conexión OBS Studio & External Encoder | Clave de transmisión privada revocable para emitir mediante RTMP/WHIP con overlays profesionales. | Modelo | Menú "Transmitir con OBS" en Creator Portal. | Ingesta RTMP / WHIP con rotación de stream keys. | Alta | Crítica | VERIFICADA | Detección de sesiones simultáneas y token OIDC de expiración rápida. | **FUNCIONAL** (`advanced-broadcast-vip-engine.ts`) |
| 4 | **CamSoda** | Cam2Cam Bidireccional Privado | Canal de video del espectador visible exclusivamente en ventana PIP para la modelo. | Modelo / Espectador | Botón "Cam2Cam" en sala de transmisión. | WebRTC PeerConnection o SFU selectivo. | Alta | Alta | VERIFICADA | Bloqueo absoluto de retransmisión al público y botón de desconexión inmediata en 1 clic. | **FUNCIONAL** (`platform_showcase.html` + `engagement-apps.ts`) |
| 5 | **CamSoda** | Búsqueda por Múltiples Etiquetas & Filtros Combinados | Filtrado acumulativo en tiempo real por etiquetas (`#1080p`, `#Lovense`, `#Español`, etc.). | Espectador | Directorio de tags y barra de filtros laterales. | Índices GIN en PostgreSQL + Búsqueda por texto. | Baja | Media | VERIFICADA | Moderación de tags para evitar términos prohibidos o ilegales (máx 10 tags). | **FUNCIONAL** (`platform_showcase.html`) |
| 6 | **CamSoda** | Cañón de Reacciones Rápidas (Tip Cannon) | Propinas preconfiguradas con animaciones flotantes sobre el reproductor de video. | Espectador | Animaciones de champagne, fuego y besos sobre el stream. | WebSockets de baja latencia + CSS overlays. | Baja | Media | VERIFICADA | Multiplicador de propinas sin saturar el canal de audio de la transmisión. | **FUNCIONAL** (`platform_showcase.html`) |
| 7 | **Stripchat** | Lovense Sonic Tiers (Vibración por Rangos) | 5 umbrales de vibración (1-14 suave, 15-49 medio, 50-99 intenso, 100-499 ultra, 500+ éxtasis). | Espectador / Modelo | Widget de juguete interactivo con RPM y pulsos en tiempo real. | Integración Lovense Standard API / WebSockets. | Media | Alta | VERIFICADA | Telemetría en pantalla visible para la modelo y el espectador con latencia < 150ms. | **FUNCIONAL** (`engagement-apps.ts`) |
| 8 | **Stripchat** | Modo Espía en Show Privado (Spy on Cams) | Entrada de espectadores a precio reducido (15 tokens/min) para ver la transmisión privada sin chat privado. | Espectador | Botón "Spy" en miniaturas de modelos en estado privado. | Ledger por minuto con facturación paralela. | Media | Alta | VERIFICADA | Consentimiento explícito de la modelo en su configuración antes de permitir espías. | **FUNCIONAL** (`engagement-apps.ts` + `platform_showcase.html`) |
| 9 | **Stripchat** | Caballero de la Sala (Room Knight) | Rango de honor para el mayor aportante de la sesión con poderes de moderación temporal. | Espectador / Modelo | Escudo ⚔️ junto al nombre de usuario en el chat. | RBAC dinámico en memoria Redis con expiración de sesión. | Baja | Media | VERIFICADA | Impedir que el caballero pueda expulsar a otros usuarios VIP o alterar configuraciones de la modelo. | **FUNCIONAL** (`engagement-apps.ts`) |
| 10 | **MyFreeCams** | Clubes de Fans & Perfiles Comunitarios | Muros de publicaciones, foros de comunidad y colecciones temáticas por modelo. | Modelo / Espectador | Pestañas de Club, Álbumes y Colecciones en perfil. | PostgreSQL relacional (suscripciones recurrentes). | Media | Media | VERIFICADA | Integración con campañas automáticas de descuento de quincena (días 15 y 30). | **FUNCIONAL** (`adult-gateways.ts`) |
| 11 | **MyFreeCams** | Objetivos Colectivos de Sala (Tip Goals) | Barra de progreso compartida para desbloquear acciones o shows especiales al alcanzar una meta en tokens. | Modelo / Espectador | Barra de meta en cabecera del chat con porcentaje acumulado. | State machine atómica en Redis y PostgreSQL. | Baja | Alta | VERIFICADA | Historial de aportantes y reembolso automático si la meta se cancela por desconexión no programada. | **FUNCIONAL** (`platform_showcase.html`) |
| 12 | **XLoveCam** | Termómetro de Ambiente (Heat Meter) | Indicador visual de 0% a 100% que mide la intensidad y entusiasmo de la sala según el flujo de tokens. | Espectador / Modelo | Barra térmica de 4 niveles (`Suave`, `Sensual`, `Caliente`, `Clímax VIP`). | Ventana deslizante de volumen de tokens en últimos 15 min. | Baja | Media | VERIFICADA | Multiplicadores de bonus visual para el chat cuando se alcanza el estado Clímax VIP. | **FUNCIONAL** (`engagement-apps.ts` + `platform_showcase.html`) |
| 13 | **XLoveCam** | Reserva de Citas Privadas VIP con Escrow | Calendario donde clientes agendan sesiones 1-a-1 futuras con retención de tokens en garantía. | Espectador / Modelo | Agenda de citas y selector de fecha/hora en perfil. | Billetera con estado `ESCROW` y liberación por cumplimiento. | Media | Alta | VERIFICADA | Cancelación protegida: penalización al cliente si cancela con menos de 2 horas; reembolso total si cancela la modelo. | **FUNCIONAL** (`engagement-apps.ts` + `schema.sql`) |

---

## 2. Mejoras de Vanguardia Propias Desarrolladas en LiveLuxury

Superando las 5 referencias, la plataforma incorpora innovaciones exclusivas auditadas:

1. **Traducción Multilingüe en Tiempo Real (10 Idiomas):**
   - Español, Inglés, Portugués, Francés, Alemán, Italiano, Japonés, Coreano, Chino y Árabe.
   - Preservación estricta de nombres de usuario (`@usuario`), comandos (`/wheel`, `/dice`) y montos de fichas (`45 TEST`).
   - Inmutabilidad del texto original en base de datos para auditoría legal y moderación humana.
   - Subtítulos de audio en vivo mediante Whisper IA con consentimiento previo de la modelo.

2. **Niveles Visuales VIP con Vigencia de 30 Días según Recarga:**
   - Rangos: `Bronce`, `Plata`, `Oro`, `Platino`, `Diamante Azul`, `VIP Morado`.
   - Colores distintivos en chat y badge con fecha de caducidad calculada con precisión horaria.
   - Sección `"Mi estado VIP"` con interruptor de privacidad para ocultar públicamente el nivel de recarga.

3. **Arquitectura para Estudios de Modelos y Monitores de Soporte:**
   - Registro de estudios con verificación empresarial (NIT/RUT, Cámara de Comercio).
   - Acuerdos de participación (SplitAgreement) que exigen aceptación explícita de la modelo y permiten desvinculación voluntaria conservando su cuenta y ganancias.
   - Monitores con modo de soporte supervisado auditado, con bloqueo criptográfico para que nunca puedan acceder a billeteras ni contraseñas.
   - Liquidaciones quincenales automatizadas (días 15 y fin de mes 00:00 COT) con prevención de doble desembolso por idempotencia.

4. **Cumplimiento Legal y Verificación Biométrica Avanzada:**
   - Adaptadores firmados para Sumsub KYC/KYB y Veriff con score de liveness $\ge 0.85$.
   - Pasarelas especializadas de alto riesgo: Segpay y CCBill con webhooks HMAC-SHA256.
   - Sanitización de biografías con DOMPurify y purga física de coordenadas GPS EXIF de fotos mediante Sharp.
   - Motor de infracciones progresivo de 6 niveles (Advertencia a Bloqueo Definitivo) con canal formal de apelaciones y liberación automática de retenciones preventivas.

5. **Calidad de Video Real y Reproductor Unificado:**
   - Selección real de calidades: desde `144p` y `Solo Audio (64 kbps)` hasta `1080p60 Full HD`, `4K UHD` y `8K UHD`.
   - Modos PiP (Ventana Flotante), Minimizado (manteniendo conexión y audio) y Maximizado Teatro.
   - Claves de transmisión OBS privadas con rotación automática y bloqueo de sesiones simultáneas.
