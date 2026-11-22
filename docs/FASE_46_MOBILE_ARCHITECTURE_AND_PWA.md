# FASE 46 — CREATOR MOBILE APP & PWA ARCHITECTURE 27.0
## ARQUITECTURA MÓVIL, PWA INSTALABLE, POLÍTICAS OFICIALES DE TIENDAS Y ESTRATEGIA DE DISTRIBUCIÓN

### 1. Visión y Justificación Técnica de la Distribución
Las plataformas para adultos y servicios de streaming webcam enfrentan restricciones taxativas e innegociables en las tiendas de aplicaciones comerciales convencionales:
- **Apple App Store (Guideline 1.1.4)**: Veta de forma absoluta cualquier aplicación que contenga contenido abiertamente pornográfico o material con fines de gratificación sexual.
- **Google Play (Política de Contenido Inapropiado)**: Prohíbe aplicaciones que muestren actos sexuales explícitos o promocionen servicios comerciales de entretenimiento para adultos.

```
+----------------------------------------------------------------------------------------------------+
|                         ESTRATEGIA DE DISTRIBUCIÓN MÓVIL SOBERANA                                   |
|                                                                                                    |
|  [Espectadores & Creadores]                                                                        |
|         |                                                                                          |
|         +---> [MODALIDAD A: Web Móvil Moderna] (Safari iOS, Chrome Android, Firefox)               |
|         |     - Totalmente responsive con Tailwind CSS Mobile-First                                |
|         |     - Reproductor ABR y Chat WebSockets adaptado a pantallas táctiles                    |
|         |                                                                                          |
|         +---> [MODALIDAD B: PWA Instalable Soberana] (Estrategia Principal Recomendada)            |
|         |     - Instalable desde el navegador ("Añadir a pantalla de inicio")                      |
|         |     - Experiencia standalone a pantalla completa (sin barras de navegador)               |
|         |     - Web Push Notifications discretas (iOS 16.4+ y Android)                             |
|         |     - Service Worker con caché seguro y sin riesgo de censura de tiendas                 |
|         |                                                                                          |
|         +---> [MODALIDAD C: Aplicaciones de Tienda] (Estrictamente descartada para pornografía)    |
|               - Prohibición de envolver WebViews para intentar engañar a los revisores de Apple    |
|                 o Google (Directrices de Cumplimiento Ético y Legal)                               |
+----------------------------------------------------------------------------------------------------+
```

### 2. Matriz Oficial de Políticas de Plataforma y Tiendas

| Plataforma / Tienda | Capacidad Evaluada | Política Oficial Vigente | Estado de Viabilidad | Estrategia Oficial LiveLuxury |
|---|---|---|---|---|
| **Apple App Store** | Publicación Nativa | Guideline 1.1.4: Contenido abiertamente sexual o pornográfico estrictamente prohibido. | `BLOQUEADO_POR_POLITICA` | No engañar ni someter binarios nativos para rechazo seguro. |
| **Google Play Store** | Publicación APK/AAB | Política de Contenido Sexual y Desnudez: Prohibición expresa de material explícito. | `BLOQUEADO_POR_POLITICA` | Descarte de publicación en Play Store. |
| **Safari / WebKit iOS** | PWA en Pantalla de Inicio | Permitido desde iOS 11.3+. Web Push Notifications autorizadas formalmente desde iOS 16.4. | `OPERATIVO_Y_VERIFICADO` | Experiencia guiada paso a paso ("Compartir" -> "Añadir a inicio"). |
| **Chrome / Android** | Web App Manifest & PWA | Evento `beforeinstallprompt` oficial para instalación nativa en 1 clic. | `OPERATIVO_Y_VERIFICADO` | Banner oficial de instalación automática en Android. |
| **Web Push API** | Notificaciones en Dispositivo | Requiere interacción explícita del usuario y contexto HTTPS seguro. | `OPERATIVO_Y_VERIFICADO` | Notificaciones discretas sin exponer nombres íntimos ni balances. |
| **WebRTC / getUserMedia** | Transmisión Móvil | Soportado en Safari iOS 14.3+ y Chrome Android en orígenes seguros (HTTPS). | `OPERATIVO_Y_VERIFICADO` | Captura con switch de cámara frontal/trasera y retorno de baja latencia. |

### 3. Arquitectura del Service Worker Seguro (Zero Data Leak)
Para garantizar máxima seguridad y cumplimiento del RGPD / Ley 1581 (Fase 43):
1. **Cache-First para Assets Estáticos**: CSS, JS transpilado, fuentes Google Fonts (Inter, Manrope) e iconografía general.
2. **Network-Only para Información Sensible**: Todas las rutas `/api/*`, sesiones de autenticación, balances del Ledger, documentos KYC, chats privados Whispers y transmisiones en vivo jamás se escriben en la caché local del Service Worker.
3. **Purga Inmediata al Cerrar Sesión**: El evento de logout emite un mensaje al Service Worker para invalidar caches temporales y purgar cualquier estado en memoria.
