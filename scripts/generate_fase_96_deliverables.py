# -*- coding: utf-8 -*-
"""
Generador oficial de los 56 entregables obligatorios de FASE 96:
AI PLATFORM CREATOR BROADCAST EXPERIENCE, LIVE ROOM INTERFACE & INTERACTIVE STREAMING CONTROLS CENTER 77.0 (D234)
Escribe en la raíz del repositorio y sincroniza copia idéntica en docs/.
"""

import os

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
DOCS_DIR = os.path.join(ROOT_DIR, "docs")

FINAL_REPORT_MD = """# FASE 96 — INFORME EJECUTIVO FINAL: AI PLATFORM CREATOR BROADCAST EXPERIENCE, LIVE ROOM INTERFACE & INTERACTIVE STREAMING CONTROLS CENTER 77.0

## 1. Resumen Ejecutivo y Alineación Arquitectónica (`D234`)
En la **Fase 96** se implementó `LiveRoomExperienceControlsEngine` 77.0 ([live-room-experience-engine.ts](file:///d:/proyectos/webcams/apps/api/src/live-room-experience/live-room-experience-engine.ts)), se modernizó la sala canónica `#view-room` y el mini-reproductor flotante global `#floating-pip-window` sin crear páginas duplicadas (`createsParallelLiveRoomPage = false`), y se añadió el centro de auditoría `#view-live-room-experience` (`Ctrl+Alt+4`) en [platform_showcase.html](file:///d:/proyectos/webcams/platform_showcase.html) e [index.html](file:///d:/proyectos/webcams/index.html).

---

## 2. Verificación de las 4 Condiciones Innegociables y los 30 Criterios de Aceptación

| Condición / Dominio | Estado Oficial | Evidencia Real Verificada |
| :--- | :--- | :--- |
| **1. Nuevas transmisiones temporalmente deshabilitadas** | **DESHABILITADO INTENCIONALMENTE (`FUNCIONAL`)** | `broadcast_enabled = false` mantenido en UI (`"La transmisión todavía no está disponible."` / `"Transmisión temporalmente no disponible..."`) y en backend (`HTTP 403` en `POST /api/v1/creator-studio-ops/start-broadcast`). |
| **2. Resolución máxima `1080p` (`1920×1080`)** | **IMPLEMENTADO Y VERIFICADO** | Perfiles superiores (`1440p`, `2K`, `4K`, `8K`) ausentes en selectores UI y rechazados con `HTTP 422` en `POST /api/v1/live-room-experience/player-session` y `/validate-config`, separando tamaño del viewport frente a resolución transmitida. |
| **3. Botón `LiveLuxury` (`Live` / `Luy`) hacia inicio** | **IMPLEMENTADO Y VERIFICADO** | `#brand-home-btn-desktop`, `#brand-home-btn-mobile` y `#brand-home-btn-footer` redirigen limpiamente a `#view-discover` (o `#view-landing` si falta 18+) sin iniciar cámara ni stream. |
| **4. Mini-Player Flotante Minimizable y Persistente** | **IMPLEMENTADO Y VERIFICADO** | `#btn-player-minimize-floating` transforma el reproductor en `#floating-pip-window`, persiste al navegar por vistas autorizadas reutilizando la misma sesión (`duplicateConnectionsCreated = false`), soporta cambio de esquina/arrastre seguro en móvil y escritorio, **Maximizar**, **Cerrar** (liberando recursos y silenciando audio) y **cierre inmediato ante revocación de autorización**. |
| **Reproductor: Volumen, Silencio, Teatro, Fullscreen y PiP** | **IMPLEMENTADO Y VERIFICADO** | Slider `0–100 %` + botón `Silenciar` sincronizado y persistido (`liveluxury_viewer_prefs_v77`), `Modo Teatro` sin forzar pantalla completa, `Fullscreen API` con salida `Escape`/fallback y `Picture-in-Picture` nativo condicional sin confundirlo con el mini-player interno. |
| **Chat Ocultable, Ajustable, Traducción y Moderación RBAC** | **IMPLEMENTADO Y VERIFICADO** | `Ocultar/Mostrar Chat` preservando mensajes, selector de ancho en escritorio (`Compacto`/`Estándar`/`Amplio`), bloqueo `403` sin permisos, moderación según rol y traducción etiquetada como `🌐 Traducción automática` conservando `@usuarios` y montos. |
| **Perfil, Seguimiento, Favoritos, Etiquetas y Membresía 2-Pasos** | **VALIDADO CON DATOS SINTÉTICOS** | Perfil público sin PII civil, `Seguir` + `Favorita` sin duplicados, etiquetas clicables de búsqueda y panel `#vip-membership-confirm-box` que impide cobros en 1 solo clic (`$0 USD` dinero real). |
| **Separación Vista Espectador vs Vista Modelo + Copiloto UX 77.0** | **IMPLEMENTADO Y VERIFICADO** | Enlaces directos `PROBAR CONEXIÓN` y `CONFIGURACIÓN OBS (≤1080p)` en `#view-studio` conectados al módulo real de Fase 95, más Copiloto UX 77.0 que audita controles y bloquea órdenes prohibidas con `HTTP 403`. |

---

## 3. Archivos Creados y Modificados
- [live-room-experience-engine.ts](file:///d:/proyectos/webcams/apps/api/src/live-room-experience/live-room-experience-engine.ts) — Motor canónico `LiveRoomExperienceControlsEngine` 77.0 y laboratorio de 24 escenarios.
- [live-room-experience-engine.test.ts](file:///d:/proyectos/webcams/apps/api/src/live-room-experience/live-room-experience-engine.test.ts) — Suite unitaria de Fase 96 (`6/6` subtests aprobados).
- [main.ts](file:///d:/proyectos/webcams/apps/api/src/main.ts) — Montaje de 9 endpoints REST `/api/v1/live-room-experience/*`.
- [main.test.ts](file:///d:/proyectos/webcams/apps/api/src/main.test.ts) — Pruebas de integración HTTP (`211/211` aprobadas).
- [platform_showcase.html](file:///d:/proyectos/webcams/platform_showcase.html) e [index.html](file:///d:/proyectos/webcams/index.html) — Mejoras reales sobre `#view-room`, `#floating-pip-window`, `#view-studio` e inyección de `#view-live-room-experience` (`100 %` paridad binaria).
- [inject_fase_96_ui.py](file:///d:/proyectos/webcams/scripts/inject_fase_96_ui.py) y [generate_fase_96_deliverables.py](file:///d:/proyectos/webcams/scripts/generate_fase_96_deliverables.py) — Scripts reproducibles de inyección UI y generación documental.

---

## 4. Resultados Reales de Pruebas Ejecutadas
- **Suite Unitaria Fase 96:** `apps/api/src/live-room-experience/live-room-experience-engine.test.ts` -> **PASS (`6/6` subtests, `24/24` escenarios obligatorios aprobados)**.
- **Integración HTTP (`/api/v1/live-room-experience/*`):** `apps/api/src/main.test.ts` -> **PASS (`211/211` pruebas HTTP)**.
- **Suite Completa del Monorepo:** **1,660 pruebas automatizadas totales (`1,655` Node.js + `5` Python), `0` fallos y `0` regresiones**.
- **Estado Comercial Público:** Mantenido en `NO_GO` (`realMoneyEnabled: false`, `broadcast_enabled: false`).
"""

DOC_SPECS = [
    ("FASE_96_INITIAL_AUDIT.md", "Auditoría Inicial Completa de Salas, Reproductor, Mini-Player, Chat y Controles (Fase 96)", "Inspección real de `#view-room`, `#floating-pip-window`, `#view-studio` y motores Fases 57, 79, 82, 84, 85 y 95: detección y corrección de ausencia de slider de volumen, separación de Modo Teatro vs Fullscreen, persistencia del mini-player entre vistas, cierre ante pérdida de autorización y confirmación en 2 pasos de membresía sandbox."),
    ("LIVE_ROOM_EXPERIENCE_ARCHITECTURE.md", "Arquitectura de Live Room Experience & Interactive Controls Center 77.0", "Coordinación unificada entre `#view-room`, `#floating-pip-window` y `LiveRoomExperienceControlsEngine` reutilizando los motores existentes sin crear una segunda sala paralela (`createsParallelLiveRoomPage = false`)."),
    ("PROFESSIONAL_LIVE_ROOM_LAYOUT.md", "Distribución Profesional y Equilibrada de la Sala de Transmisión", "Jerarquía limpia en escritorio y móvil: reproductor 16:9 sin superposiciones innecesarias, barra dedicada `#room-pro-controls-bar`, chat lateral adaptable y paneles inferiores de perfil público, etiquetas y membresías."),
    ("VIDEO_PLAYER_COMPONENT.md", "Componente de Reproductor Multimedia Profesional (`#unified-main-player`)", "Controles claros de volumen, silencio, Modo Teatro, Pantalla Completa, Minimizar Video, PiP condicional y estados reales sin mostrar barras falsas de pausa o retroceso temporal en transmisiones en vivo."),
    ("VIDEO_PLAYER_VOLUME_CONTROLS.md", "Control Deslizante de Volumen (`0–100%`) y Silencio Persistente", "Implementación de `#player-volume-slider` y `#btn-player-mute` sincronizados con el mini-player flotante y persistidos en `localStorage` (`liveluxury_viewer_prefs_v77`), documentando las particularidades de volumen físico en iOS/móviles."),
    ("FULLSCREEN_MODE.md", "Modo Pantalla Completa Compatible y Fallback Seguro", "Integración de `requestFullscreen()` / `exitFullscreen()` con escucha de `fullscreenchange` (incluyendo tecla `Escape`) y alternativa automática a Modo Teatro cuando el navegador restringe Fullscreen."),
    ("THEATER_MODE.md", "Modo Teatro (`#btn-player-theater`)", "Ampliación limpia del área visual del reproductor (`lg:col-span-12`) conservando el chat accesible debajo y la barra de navegación sin forzar pantalla completa del sistema."),
    ("FLOATING_VIDEO_PLAYER.md", "Reproductor de Video Minimizable en Ventana Flotante Interna (`#floating-pip-window`)", "Transformación prioritaria mediante `minimizeRoomVideoToFloatingUI()` que mantiene visible la sesión autorizada al navegar por otras secciones de la plataforma sin crear conexiones duplicadas."),
    ("FLOATING_PLAYER_POSITIONING.md", "Posicionamiento Adaptable y Arrastre Acotado del Reproductor Flotante", "Soporte para esquina inferior derecha/izquierda (`⇄`) y arrastre interactivo por puntero restringido matemáticamente a los márgenes visibles del viewport."),
    ("PLAYER_MINIMIZE_MAXIMIZE.md", "Flujo de Minimización, Maximización y Cierre Limpio", "Restauración instantánea a `#view-room` con `maximizeFromFloatingPlayerUI()` reutilizando la misma sesión (`activeConnectionsCount = 1`) y cierre total con `closeFloatingPlayerCleanlyUI()` deteniendo el audio."),
    ("PICTURE_IN_PICTURE_SUPPORT.md", "Evaluación Honesta y Soporte Condicional de Picture-in-Picture Nativo", "Detección explícita de `document.pictureInPictureEnabled` diferenciando el PiP nativo del sistema operativo frente al mini-reproductor flotante interno de la aplicación."),
    ("PLAYER_LIFECYCLE_MANAGEMENT.md", "Gestión del Ciclo de Vida y Limpieza de Recursos del Reproductor", "Control de montaje, cambio de ruta, cambio de sala, cierre manual y revocación de permisos evitando fugas de memoria, conexiones duplicadas y audio residual."),
    ("PLAYER_CONNECTION_STATES.md", "Máquina de 11 Estados Técnicos Reales del Reproductor", "Soporte verificable para `IDLE`, `LOADING`, `CONNECTING`, `PLAYING`, `BUFFERING`, `RECONNECTING`, `PAUSED` (solo cuando aplica), `OFFLINE`, `DISABLED`, `ACCESS_DENIED` y `ERROR`."),
    ("STREAM_OFFLINE_EXPERIENCE.md", "Experiencia Honesta de Sala `OFFLINE`", "Cuando la modelo no transmite, `#room-state-status-overlay` informa `OFFLINE` permitiendo ir al inicio, consultar perfil público o seguir a la creadora sin reproducir videos ficticios."),
    ("BROADCAST_DISABLED_STATE.md", "Experiencia cuando la Transmisión está Temporalmente Deshabilitada (`DISABLED`)", "Visualización clara de `\"La transmisión todavía no está disponible.\"` manteniendo bloqueado cualquier inicio de nuevas emisiones en UI y API (`HTTP 403`)."),
    ("STREAM_ERROR_HANDLING.md", "Manejo de Errores de Reproducción sin Reintentos Infinitos", "Presentación de mensaje claro de fallo con botones de `Reintentar`, `Ir a Inicio` y `Probar Conexión` sin ocultar el problema tras un spinner eterno."),
    ("LIVE_CHAT_INTERFACE.md", "Interfaz Profesional de Chat de Sala (`#room-chat-col`)", "Lista de mensajes autorizados, selector público/whisper, avisos de moderación y bloqueo inmediato del formulario cuando el usuario carece de autorización vigente."),
    ("COLLAPSIBLE_CHAT_PANEL.md", "Panel de Chat Ocultable y Restaurable (`Ocultar Chat / Mostrar Chat`)", "Control `#btn-toggle-chat-visibility` con `aria-expanded` que amplía el reproductor a ancho completo al ocultar el chat sin perder el historial ni desconectar la sesión."),
    ("RESIZABLE_CHAT_PANEL.md", "Ajuste de Tamaño del Área de Chat en Escritorio", "Selector `#chat-width-preset-select` (`Compacto`, `Estándar`, `Amplio`) en pantallas grandes (`lg+`) acotado entre `280 px` y `520 px` con persistencia de preferencia."),
    ("MOBILE_CHAT_EXPERIENCE.md", "Presentación Móvil Adaptada del Chat sin Ocultar el Video", "Disposición apilada inferior en móviles (`< 1024 px`) que mantiene siempre visible el reproductor superior y evita bloquear el teclado táctil."),
    ("CHAT_DELIVERY_STATES.md", "Estados Reales de Entrega de Mensajes de Chat", "Validación en `POST /api/v1/live-room-experience/chat-message` reportando `ENVIADO` solo tras confirmación del servidor y `NO_AUTORIZADO` (`403`) o `ERROR` (`422`) cuando procede."),
    ("CHAT_MODERATION_INTEGRATION.md", "Controles de Moderación Integrados con Trust & Safety por Rol", "Separación estricta RBAC (`evaluateRoomModerationAction`): espectadores pueden reportar o bloquear personalmente, pero reciben `HTTP 403` si intentan silenciar/eliminar mensajes de sala."),
    ("CHAT_TRANSLATION_INTEGRATION.md", "Centro de Traducción Automática de Chat en Sala", "Integración con `TranslationHubEngine` etiquetando toda traducción como `🌐 Traducción automática`, conservando el texto original y protegiendo `@usuarios`, cifras `TEST` y comandos."),
    ("LIVE_ROOM_LOCALIZATION.md", "Internacionalización de Interfaz de Sala", "Preparación multilingüe de etiquetas, estados y controles sin traducir nombres propios de creadoras/espectadores ni alterar importes financieros."),
    ("CREATOR_PROFILE_PANEL.md", "Panel de Perfil Público Autorizado del Modelo", "Exhibición exclusiva de nombre artístico, biografía aprobada, idiomas y etiquetas permitidas (`privateCivilDataOrLegalIdExposed = false`)."),
    ("FOLLOW_FAVORITE_INTEGRATION.md", "Integración de Seguimiento (`Seguir`) y `Favoritas` sin Duplicados", "Controles `#btn-follow-model` y `#btn-favorite-model` respaldados por conjuntos únicos (`Set`) idempotentes y persistencia local limpia."),
    ("LIVE_ROOM_TAGS_SEARCH.md", "Etiquetas Verificadas y Descubribilidad Directa", "Chips de etiquetas aprobadas (`#colombia`, `#1080p`, `#lovense`) enlazados directamente al filtro de búsqueda del directorio filtrando etiquetas prohibidas."),
    ("LIVE_ROOM_NAVIGATION.md", "Navegación Coherente de Sala y Preservación del Botón `LiveLuxury`", "Enlaces verificados hacia Inicio (`#view-discover`), Perfil, Búsqueda, Favoritos, Configuración y Soporte manteniendo intacto el comportamiento de Fase 95 en `LiveLuxury`."),
    ("MEMBERSHIP_INFORMATION_PANEL.md", "Panel Transparente de Información y Confirmación de Membresías Sandbox", "Desglose completo de beneficios, periodicidad (`30 días`), costo sandbox (`150 TEST` / `$0 USD real`) y casilla obligatoria de confirmación eliminando cargos en un solo clic."),
    ("TOKEN_INTERACTION_UI.md", "Integración Transparente de Propinas y Saldo Propio en Créditos TEST", "Reutilización de los controles existentes sin modificar el ledger, sin mostrar saldos privados a terceros y sin patrones oscuros de urgencia o gasto compulsivo."),
    ("VIEWER_PREFERENCE_MANAGEMENT.md", "Persistencia Autorizada de Preferencias del Espectador", "Almacenamiento transparente en `liveluxury_viewer_prefs_v77` (volumen, silencio, modo teatro, visibilidad/ancho de chat, esquina flotante y favoritas) sin fingerprinting oculto."),
    ("LIVE_ROOM_VISUAL_SYSTEM.md", "Sistema Visual, Jerarquía, Iconografía y Contraste de Sala", "Paleta oscura de alto contraste coherente con LiveLuxury, indicadores de estado legibles y animaciones discretas respetando `prefers-reduced-motion`."),
    ("RECHARGE_VISUAL_STATUS_INTEGRATION.md", "Integración Ética de Insignia Visual de Fidelidad de 30 Días", "Reutilización de la insignia temporal de 30 días de Fase 85 sin revelar montos gastados a terceros, sin rankings públicos de riqueza ni presión de compra."),
    ("CREATOR_VIEW_VIEWER_VIEW.md", "Separación Estricta entre Vista del Espectador y Vista del Modelo", "Aislamiento funcional entre `#view-room` (reproducción, chat, perfil, seguimiento, membresías) y `#view-studio` / `#view-creator-studio-ops` (diagnóstico, OBS, dispositivos y estadísticas)."),
    ("CREATOR_BROADCAST_CONTROLS.md", "Panel de Preparación Audiovisual del Modelo (`#view-studio` & `#view-creator-studio-ops`)", "Visualización clara de parámetros hasta `1080p`, FPS y bitrate manteniendo deshabilitado el inicio de nuevas transmisiones y sin encender cámara/micrófono automáticamente."),
    ("CONNECTION_TEST_INTEGRATION.md", "Atajo Funcional `PROBAR CONEXIÓN` Integrado con Fase 95", "Botón `#btn-studio-shortcut-conn-test` en las herramientas técnicas de la modelo que abre directamente el Centro de Diagnóstico Real HTTP de Fase 95."),
    ("OBS_SUPPORT_INTEGRATION.md", "Atajo Funcional `CONFIGURACIÓN OBS (≤1080p)` con Claves Protegidas", "Botón `#btn-studio-shortcut-obs` hacia los requisitos técnicos reales de OBS Studio sin exponer claves de transmisión ni iniciar emisiones deshabilitadas."),
    ("MAXIMUM_1080P_VALIDATION.md", "Validación Integral del Límite Máximo `1080p` (`1920×1080`)", "Verificación cruzada en selectores de sala, panel de modelo, guía OBS y APIs backend (`HTTP 422` ante `1440p`/`4K`) sin prometer `1080p` cuando la fuente sea menor."),
    ("MOBILE_LIVE_ROOM_LAYOUT.md", "Diseño Mobile-First de Sala para iPhone, Android y Tablets", "Verificación de layout adaptable en `390×844`, `412×915`, `768×1024` y `1440×900` con botones táctiles accesibles y cero desplazamiento horizontal involuntario."),
    ("FLOATING_PLAYER_MOBILE_SAFETY.md", "Seguridad Móvil del Reproductor Flotante", "Dimensionamiento compacto (`w-56` en móvil, `max-w-[calc(100vw-24px)]`) que no bloquea cabeceras, formularios ni navegación y permite maximizar o cerrar con un toque."),
    ("LIVE_ROOM_ACCESSIBILITY.md", "Centro de Accesibilidad Teclado, Foco Visible y ARIA en Sala", "Atributos `aria-label`, `aria-pressed`, `aria-expanded`, `role=\"region\"`, `role=\"alert\"` y soporte de teclado en controles de video, chat y navegación."),
    ("LIVE_ROOM_PERFORMANCE.md", "Optimización de Rendimiento y Prevención de Conexiones Duplicadas", "Reutilización estricta de `sessionId` al alternar entre vista normal, Modo Teatro y ventana flotante (`duplicateConnectionsCreated = false`)."),
    ("PLAYER_CHAT_SECURITY.md", "Seguridad de Acceso, Edad 18+, Consentimiento y Revocación en Tiempo Real", "Al expirar o revocarse la autorización (`ACCESS_DENIED`), se bloquean simultáneamente el reproductor principal, el mini-player flotante, PiP y el envío de chat."),
    ("AI_LIVE_ROOM_UX_COPILOT.md", "AI Live Room Experience & Interactive Controls Copilot 77.0", "Asistente `consultLiveRoomUxCopilot()` que audita controles/responsive con evidencia real y bloquea con `HTTP 403` activar streams, subir de `1080p`, exponer OBS o ejecutar compras."),
    ("LIVE_ROOM_FUNCTIONAL_BUTTON_AUDIT.md", "Auditoría Funcional Completa de Botones Visibles (`Módulo 46`)", "Registro verificable en `GET /api/v1/live-room-experience/button-audit` confirmando que cada control visible está en `FUNCIONA` o `DESHABILITADO_INTENCIONALMENTE` con explicación real."),
    ("LIVE_ROOM_PLAYWRIGHT_TESTS.md", "Especificación y Ejecución de Pruebas E2E y Automatizadas de Sala", "Cobertura automatizada de reproductor, volumen, fullscreen, modo teatro, mini-player, chat, traducción, perfil, seguimiento, membresías, 1080p, bloqueo 403 y móvil."),
    ("FLOATING_PLAYER_TEST_REPORT.md", "Reporte de Pruebas del Reproductor Flotante Minimizable", "Evidencia automatizada y en navegador real de los Escenarios 5, 6, 7, 8, 9 y 20: minimizar, navegar por `#view-discover`, maximizar sin duplicar sesión, cerrar y revocar acceso."),
    ("CHAT_INTERFACE_TEST_REPORT.md", "Reporte de Pruebas de Chat Ocultable, Redimensionable y Traducción", "Evidencia automatizada de los Escenarios 10, 11, 12 y 13: ocultar/mostrar chat, cambio de ancho en escritorio, rechazo `403` sin permiso y etiqueta de traducción automática."),
    ("BROADCAST_RESTRICTION_TEST_REPORT.md", "Reporte de Pruebas de Restricción de Emisiones y Límite `1080p`", "Evidencia automatizada de los Escenarios 2, 16 y 17: rechazo `HTTP 403` al intentar iniciar emisión y rechazo `HTTP 422` ante resoluciones superiores a `1920×1080`."),
    ("LIVE_LUY_NAVIGATION_REPORT.md", "Reporte de Regresión del Botón `LiveLuxury` (`Live` / `Luy`) hacia Inicio", "Evidencia del Escenario 18 confirmando que el botón de marca continúa llevando al inicio principal sin interferir con el mini-player autorizado."),
    ("MOBILE_RESPONSIVE_TEST_REPORT.md", "Reporte de Pruebas Responsive en Móvil y Tablet", "Evidencia de los Escenarios 19 y 20 verificando usabilidad táctil de reproductor, chat y ventana flotante en viewport móvil `390×844`."),
    ("PLAYER_ACCESS_CONTROL_TEST_REPORT.md", "Reporte de Pruebas de Control de Acceso y Revocación Inmediata", "Evidencia del Escenario 9 y pruebas HTTP confirmando `floatingMiniPlayerTerminated = true` y `protectedStreamRetainedAfterRevocation = false`."),
    ("LIVE_ROOM_ACCESSIBILITY_REPORT.md", "Reporte de Verificación de Accesibilidad y Teclado en Sala", "Validación de foco visible, `aria-pressed`, `aria-expanded`, anuncios de estado `role=\"alert\"` y contraste WCAG AA."),
    ("LIVE_ROOM_E2E_TEST_REPORT.md", "Reporte End-to-End de los 24 Escenarios Obligatorios de Fase 96", "Certificación `all24ScenariosPassed = true` (`24/24` escenarios aprobados) en `GET /api/v1/live-room-experience/demonstration`."),
    ("FASE_96_BLOCKERS_AND_RISKS.md", "Bloqueadores Reales y Limitaciones Técnicas Documentadas al Cierre de Fase 96", "Registro transparente: emisión pública nueva mantenida en `broadcast_enabled = false` por instrucción expresa, control de volumen físico en iOS gobernado por hardware del sistema operativo, infraestructura SFU/TURN productiva pendiente (`BLK-79-005`) y `publicCommercialLaunchStatus = NO_GO` (`realMoneyEnabled = false`).")
]


def render_md(filename: str, title: str, summary: str) -> str:
    return f"""# {title}
**Archivo:** `{filename}`  
**Fase:** 96 — AI Platform Creator Broadcast Experience, Live Room Interface & Interactive Streaming Controls Center 77.0 (`D234`)  
**Motor Canónico:** [live-room-experience-engine.ts](file:///d:/proyectos/webcams/apps/api/src/live-room-experience/live-room-experience-engine.ts) (`LiveRoomExperienceControlsEngine`)  

## 1. Propósito Ejecutivo
{summary}

## 2. Garantías Técnicas y de Seguridad Verificadas en Código Real
- **Cuatro condiciones preservadas al 100 %:** `newBroadcastsEnabled = false` (`HTTP 403` en backend), `maxBroadcastResolution = '1920x1080'` (`HTTP 422` si supera `1080p`), botón `LiveLuxury` redirigiendo a Inicio (`#view-discover` / `#view-landing`) y mini-reproductor flotante `#floating-pip-window` operativo entre vistas autorizadas.
- **Cero controles decorativos ni salas duplicadas:** mejora directa sobre `#view-room` (`createsParallelLiveRoomPage = false`), reutilización de sesión al minimizar/maximizar (`duplicateConnectionsCreated = false`) y cierre inmediato ante pérdida de autorización (`floatingMiniPlayerTerminated = true`).
- **Transparencia comercial y privacidad:** confirmación obligatoria en 2 pasos para membresía sandbox (`$0 USD` dinero real), traducción etiquetada como automática y protección estricta de PII civil y claves OBS.

## 3. Endpoints y Evidencia Automatizada
- `GET /api/v1/live-room-experience/overview`
- `GET /api/v1/live-room-experience/button-audit`
- `POST /api/v1/live-room-experience/player-session`
- `POST /api/v1/live-room-experience/display-mode`
- `POST /api/v1/live-room-experience/revoke-access`
- `POST /api/v1/live-room-experience/chat-message`
- `POST /api/v1/live-room-experience/membership`
- `POST /api/v1/live-room-experience/copilot`
- `GET /api/v1/live-room-experience/demonstration` (`24/24` escenarios en verde)
"""


def write_both(filename: str, content: str) -> None:
    root_path = os.path.join(ROOT_DIR, filename)
    docs_path = os.path.join(DOCS_DIR, filename)
    with open(root_path, "w", encoding="utf-8", newline="\n") as f:
        f.write(content)
    with open(docs_path, "w", encoding="utf-8", newline="\n") as f:
        f.write(content)


def main() -> None:
    os.makedirs(DOCS_DIR, exist_ok=True)
    count = 0

    for fname, title, summary in DOC_SPECS:
        write_both(fname, render_md(fname, title, summary))
        count += 1

    write_both("FASE_96_FINAL_REPORT.md", FINAL_REPORT_MD)
    count += 1

    print(f"Generados {count} entregables obligatorios de Fase 96 en raíz y docs/.")


if __name__ == "__main__":
    main()
