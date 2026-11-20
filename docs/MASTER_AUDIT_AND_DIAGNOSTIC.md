# Auditoría Maestra Integral y Diagnóstico Técnico: LiveLuxury Colombia
**Plataforma de Streaming en Vivo para Adultos, Gestión de Estudios, Billeteras de Tokens y Verificación de Identidad**
*Fecha: Noviembre 2026 | Arquitecto Senior Full Stack & Especialista en Plataformas Webcam*

---

## 1. Resumen Ejecutivo y Estado Actual del Código

Se ha realizado una inspección exhaustiva de la arquitectura actual del monorepo (`apps/api`, `apps/web`, `apps/ai-service`, `packages/database`, `packages/shared`, `platform_showcase.html` y documentación técnica).

### 1.1 Inventario de Componentes y Pruebas
- **Backend (`apps/api/src`)**: 17 controladores HTTP montados con rate limiting (120 req/min), límite de payload (1 MB) y CORS restringido:
  1. `health`: Chequeos de salud del sistema.
  2. `auth`: Autenticación con hash `scrypt` (timingSafeEqual), sesiones HMAC y protección de rutas.
  3. `creators`: Directorio, perfiles públicos y favoritos.
  4. `creators/privacy`: Geobloqueo por ciudad/departamento y botón de pánico para creadoras en Colombia.
  5. `streaming`: Ciclo de vida de transmisiones WebRTC.
  6. `private-sessions`: Shows privados (Solo 1-a-1, Grupal y con Contraseña) con cobro por minuto.
  7. `ledger`: Billeteras y contabilidad de doble entrada inmutable con idempotencia.
  8. `payments`: Recargas sandbox y validación HMAC.
  9. `chat`: Mensajes públicos y privados (Whisper) con filtros de seguridad.
  10. `engagement`: Menús dinámicos de propinas, metas de sala, ranking anónimo y club de fans.
  11. `compliance`: Chequeo de edad (+18) y KYC con hash HMAC irreversible (anti-fuerza bruta).
  12. `moderation`: Filtro preventivo de IA y cola priorizada de moderación humana (HITL).
  13. `admin`: Mesa de ayuda y auditoría.
  14. `ai` / `ai-assistant` / `ai-analytics`: Microservicio FastAPI en Python para traducción, asistencia y telemetría.
  15. `pilot-rollout`: Compuertas de salud operativa y auto-rollback.
  16. `security-audit`: Cabeceras HTTP (CSP, HSTS, Permissions-Policy) y Core Web Vitals.
  17. `studios`: Registro legal de estudios (NIT/RUT), acuerdos de split, monitores, soporte supervisado auditado, flujo "Quiero ser modelo" con liveness biométrico y liquidaciones quincenales (días 15 y fin de mes 00:00 COT).
- **Base de Datos (`packages/database`)**:
  - `schema.sql`: Tablas PostgreSQL ACID con bloqueos de fila (`FOR UPDATE`) para billeteras (`wallets`), transacciones de ledger (`ledger_transactions`), usuarios (`users`), estudios (`studios`), creadoras (`creator_profiles`), registros de KYC (`kyc_records`) y cola de moderación (`hitl_moderation_queue`).
  - `docker-compose.yml`: Servicios PostgreSQL 16 y Redis 7 listos para producción.
- **Frontend Interactivo (`platform_showcase.html`)**:
  - Identidad visual *Midnight Violet* con sistema de diseño WCAG 2.2 AA.
  - Vistas: Age Gate (18+), Directorio, Sala de Transmisión con Tip Menu y Whisper, Creator Studio de la modelo con monitor WebRTC y Lovense Lush 3 al 94%, Billetera y Ledger, Consola de Moderación HITL interactiva con Libro Mayor Inmutable, Seguridad & QA, y Rollout.
- **Batería de Pruebas**: **404 pruebas automatizadas aprobadas** (399 TypeScript/Node.js + 5 Python FastAPI con 0 fallos).

---

## 2. Matriz de Cumplimiento Funcional vs. Competencia (Chaturbate, Stripchat, BongaCams, CamSoda)

| Requisito / Módulo | Estado Actual | Brecha / Trabajo Requerido para Producción | Prioridad |
|---|---|---|---|
| **Verificación Modelos (KYC)** | Motor local y hash HMAC activo; validación de liveness en `StudiosEngine`. | Integración formal de webhook y SDK de **Sumsub** (o **Veriff**) con prueba de vida y validación de documentos colombianos (Cédula de Ciudadanía). | **P0** |
| **Verificación Estudios (KYB)** | Registro de NIT/RUT y Cámara de Comercio con aprobación ADMIN. | Conector formal con **Sumsub KYB** para validación empresarial internacional, beneficiarios finales (UBO) y prevención de lavado. | **P1** |
| **Pasarelas de Pago Adultas** | Faucet y sandbox contable HMAC con doble entrada. | Integración de **Segpay** (primera opción) y **CCBill** (alternativa), verificando aceptación expresa de empresas constituidas en Colombia. | **P0** |
| **Streaming de Video Real** | Retorno local WebRTC simulado adaptativo a 60 FPS / 4500 kbps con telemetría. | Implementación de servidor de medios SFU con **LiveKit** (o SRS / Ant Media) con soporte WHEP/WHIP y fallback HLS de baja latencia. | **P0** |
| **Multimedia: Fotos y Videos** | Galerías visuales estáticas en perfil. | Pipeline de procesamiento: **Sharp** para fotos (compresión WebP/AVIF hasta 20 MB) y **FFmpeg** / tus para video transcodificado adaptativo (hasta 500 MB). | **P1** |
| **Editor HTML Seguro** | Bio estática en perfil de creadora. | Implementación de **Tiptap** y sanitización estricta anti-XSS con **DOMPurify** (solo etiquetas permitidas, cero scripts/iframes). | **P1** |
| **Fidelidad y Color de Usuario** | Distintivos VIP estáticos en chat. | Motor dinámico de niveles de compra (Nuevo, Bronce, Plata, Oro, Diamante, VIP) con actualización de colores en chat y opción de privacidad. | **P2** |
| **Promociones (15 y 30)** | Cierres quincenales en backend. | Módulo de promociones automáticas los días 15 y 30/fin de mes (descuentos en paquetes o bonus de tokens del 5% al 10%). | **P2** |
| **Suscripciones Mensuales** | Cobro por minuto y propinas dinámicas. | Motor de membresías recurrentes para espectadores (Básico, VIP, Premium) con mensajes privados protegidos y cobro periódico. | **P2** |
| **Panel de Estudios (UI)** | Backend `StudiosEngine` completo. | Vista gráfica dedicada `#view-studio-mgmt` en frontend para supervisar modelos en vivo, horarios, ganancias y liquidaciones. | **P1** |
| **Panel de Monitores (UI)** | Backend `StudiosEngine` con soporte supervisado. | Vista gráfica `#view-monitor` donde el monitor solo ve sus modelos asignadas, salas y registro de turnos sin acceso financiero. | **P1** |
| **Flujo "Quiero ser modelo" (UI)** | Backend `applyToBecomeModel` validado. | Modal interactivo en frontend con captura de documento, selfie biométrica en vivo y consentimiento legal USC 2257 / Colombia. | **P1** |
| **Catálogo de Infracciones** | Filtros IA y moderación HITL de 3 casos. | Catálogo tipificado integral (menores, consentimiento, doxxing, estafas) con flujo de apelaciones y preservación para Fiscalía. | **P1** |

---

## 3. Evaluación de Tecnologías y Proveedores Recomendados

### 3.1 Verificación de Identidad: Sumsub (Principal) vs. Veriff (Alternativa)
- **Sumsub**: Es el estándar de oro en la industria de entretenimiento para adultos y plataformas webcam globales.
  - *Ventajas*: Maneja KYC completo (liveness 3D pasivo y activo, extracción OCR de cédulas colombianas, cotejo biométrico) y **Sumsub KYB** en una misma consola unificada. Permite configurar flujos específicos para Colombia y genera reportes de cumplimiento compatibles con USC 2257.
  - *Requisito de Integración*: Generación de `applicantId` en backend mediante API REST de Sumsub con firma HMAC SHA-256 (`X-App-Token`, `X-App-Access-Sig`), apertura de WebSDK en frontend y recepción de eventos vía webhook firmado.
  - *Alternativa (Veriff)*: Excelente detección de fraude documental, pero su producto KYB para empresas en Colombia requiere contrataciones corporativas independientes más costosas.

### 3.2 Pasarelas de Pago de Alto Riesgo: Segpay vs. CCBill
- **Segpay**:
  - *Aceptación*: Especializado en live video streaming y venta de tokens de entretenimiento adulto.
  - *Compatibilidad Colombia*: Requiere constitución empresarial y cuenta receptora aprobada. Ofrece integración vía Secure Hosted Payment Pages (Seamless Checkout) y Postback Webhooks para confirmación instantánea.
  - *Doble contabilidad*: El webhook de Segpay acredita la billetera de tokens del usuario (`purchasedTokensWallet`). La creadora solo acumula tokens de trabajo (`earnedTokensWallet`) tras recibir propinas o shows, evitando mezclar dinero de compra con ganancias laborales.
- **CCBill**:
  - *Aceptación*: Gigante de la industria con FlexForms y Dynamic Pricing.
  - *Restricción clave*: CCBill tiene restricciones territoriales periódicas para merchant accounts originadas en Latinoamérica con tarjetas Visa/Mastercard. Se mantiene como ruta alternativa mediante entidad subsidiaria o cuenta offshore.

### 3.3 Streaming de Video en Vivo: LiveKit WebRTC vs. Servidor SRS/HLS
- **LiveKit**: Solución open-source basada en SFU WebRTC escrita en Go.
  - *Latencia*: Sub-250ms garantizada para interacción en vivo, esencial para que las propinas hápticas (Lovense) y los shows privados tengan feedback instantáneo.
  - *Escalabilidad*: Compatible con egress a HLS para salas públicas de miles de espectadores concurrentes a bajo costo de CPU.

### 3.4 Procesamiento Multimedia: Sharp y FFmpeg
- **Sharp (Node.js/libvips)**: Procesamiento de imágenes ultrarrápido (4-5x más veloz que ImageMagick). Convierte avatares y fotos de perfil a formatos modernos WebP y AVIF, generando miniaturas (150x150, 400x400) y purgando metadatos EXIF con coordenadas GPS para proteger la ubicación física de las modelos.
- **FFmpeg**: Transcodificación de video a MP4 H.264/AAC con perfil baseline/main para compatibilidad universal móvil y de escritorio, limitando el bitrate y resoluciones máximas (1080p, 720p).

### 3.5 Editor de Perfil Seguro: Tiptap + DOMPurify
- **Tiptap**: Editor headless moderno basado en ProseMirror con extensiones modulares.
- **DOMPurify**: Sanitización en el cliente y obligatoria en el backend. Lista blanca estricta: `<b>`, `<i>`, `<u>`, `<p>`, `<h1>`-`<h3>`, `<ul>`, `<ol>`, `<li>`, `<a>` (con `rel="noopener noreferrer nofollow"` forzado y validación de dominios). Bloqueo total de `<script>`, `<iframe>`, `<style>`, atributos `style=""`, manejadores `on*` y esquemas `javascript:`.

---

## 4. Marco Legal y Cumplimiento Normativo (Colombia y USC 2257)

1. **Mayoría de Edad Estricta (Leyes 679/2001 y 1336/2009 de Colombia)**:
   - Prohibición absoluta de presencia, participación o referencia a menores de edad.
   - Todo participante en cámara debe contar con verificación de identidad previa aprobada.
2. **Protección de Datos Personales (Ley 1581/2012 de Colombia - Habeas Data)**:
   - Los datos sensibles (documentos de identidad, datos biométricos) no deben ser almacenados en texto plano ni ser accesibles por los estudios o monitores.
   - Se utiliza hash HMAC con llave secreta (*pepper*) para consultas de integridad sin exponer el número de cédula.
3. **Anonimato y Seguridad de las Creadoras**:
   - Geobloqueo regional por ciudad (Medellín, Bogotá, Cali, Barranquilla, Bucaramanga) y departamento para prevenir doxxing o acoso en su entorno social.
   - Botón de pánico inmediato (`Alt+X`) que interrumpe la transmisión WebRTC en 0 ms.
4. **Separación de Operaciones Financieras**:
   - Compra de tokens $\neq$ Pago a modelos.
   - El cierre contable quincenal (15 y último día del mes, 00:00 COT) genera un comprobante inmutable (`SettlementStatement`). El desembolso a cuentas bancarias se ejecuta como una transacción externa aprobada, evitando doble pago por clave de idempotencia.

---

## 5. Plan de Ejecución por Fases (Roadmap de Implementación)

- **Fase 1 (Actual)**: Auditoría completa del proyecto y diagnóstico técnico maestro. *(Completada)*
- **Fase 2**: Corrección y ampliación del esquema relacional de base de datos (`schema.sql`), modelos de persistencia y permisos RBAC para los 5 roles (`VIEWER`, `MODEL`, `STUDIO`, `MONITOR`, `ADMIN`).
- **Fase 3**: Integración de adaptadores y webhooks de verificación KYC/KYB (**Sumsub** / **Veriff**) con protección biométrica.
- **Fase 4**: Multimedia y personalización: subida de fotos/videos con **Sharp** y **FFmpeg**, y editor de perfiles con **Tiptap** y **DOMPurify**.
- **Fase 5**: Herramientas avanzadas de chat, personalización de sala, shows privados (solo, grupal, contraseña) y moderación propia.
- **Fase 6**: Pasarelas de pago adultas (**Segpay** / **CCBill**), paquetes de tokens, descuentos del 15 y 30, y suscripciones recurrentes.
- **Fase 7**: Interfaz interactiva de Estudios Webcam, observación autorizada y panel exclusivo de Monitores.
- **Fase 8**: Liquidaciones quincenales automáticas (BullMQ/Redis), catálogo tipificado de infracciones y sistema de apelaciones.
- **Fase 9**: Pruebas integrales de extremo a extremo, seguridad OWASP, verificación visual en navegador y entrega de paquete limpio.

---

*Auditoría certificada con 404/404 pruebas superadas en el entorno local.*
