# Fase 34 — Catálogo Curricular y Certificaciones Internas

### 1. Las 10 Certificaciones Internas Oficiales

LiveLuxury Colombia emite 10 certificaciones digitales basadas en competencias técnicas y operativas verificables:

| Código | Título de la Certificación | Rol Objetivo | Módulos Requeridos | Nota Mínima Quiz / Lab |
| :--- | :--- | :--- | :--- | :--- |
| **CERT-FND-01** | Creator Academy — Fundamentos | Modelos Nuevos | Configuración de perfil, consentimiento, seguridad de cuenta. | 80% / Lab 100% |
| **CERT-OBS-01** | OBS Studio — Configuración Básica | Modelos / Estudios | Fuentes, escenas, resolución 1080p, audio 48kHz. | 85% / Lab 100% |
| **CERT-OBS-02** | OBS Studio — Producción Avanzada | Modelos Pro / Tech | Overlays dinámicos, filtros de ruido, transiciones Stinger. | 85% / Lab 100% |
| **CERT-STR-01** | Streaming Quality — Nivel Profesional | Todos los Creadores | WHIP WebRTC (RFC 9725), bitrate adaptativo, estabilidad. | 80% / Lab 90% |
| **CERT-SEC-01** | Digital Security — Fundamentos | Todos los Roles | Passkeys, MFA, defensa ante phishing y geobloqueo. | 90% / Drill 100% |
| **CERT-COS-01** | Creator OS — Usuario Avanzado | Modelos / Directores | Ventanas flotantes, calendario, automatizaciones y copilot. | 80% / Lab 85% |
| **CERT-MED-01** | AI Media Studio — Edición Profesional | Modelos Pro | RAW editor, exportación WebP/AVIF, marcas de agua. | 85% / Lab 90% |
| **CERT-COM-01** | Community Management — Fundamentos | Modelos / Moderadores| Dinámicas de chat, moderación, tip goals, límites sanos. | 85% / Caso 100% |
| **CERT-STU-01** | Studio Operations — Administración | Directores de Estudio | Sedes, turnos, contratos, liquidaciones y DIAN. | 90% / Audit 100% |
| **CERT-TEC-01** | Technical Support — Streaming | Soporte / IT | Diagnóstico WebRTC, paquetes perdidos, latencia y fallback. | 90% / Lab 95% |

---

### 2. Estructura de Cursos y Lecciones
Cada curso en el catálogo LMS se compone de:
- **Metadatos**: Título, categoría, nivel (Básico, Intermedio, Avanzado), duración estimada (horas/minutos), idioma disponible.
- **Lecciones Teóricas e Interactivas**: Video explicativo, transcripción completa, glosario técnico y conceptos clave.
- **Laboratorio Práctico**: Entorno de prueba donde se aplican los conocimientos (ej. calibrar un perfil de OBS Studio en el simulador).
- **Evaluación Final (Quiz)**: Banco aleatorio de preguntas con retroalimentación explicativa para respuestas incorrectas.
- **Certificado Asociado**: Emisión automática con código QR/Hash HMAC verificable.

---

### 3. Validez y Protocolo de Verificación Pública
Cada certificado cuenta con:
- `certificateId`: Identificador único con prefijo `CERT-LUX-XXXXXX`.
- `issuedToPublicName`: Nombre artístico o identificador público autorizado (nunca cédula ni nombre civil real para proteger el anonimato).
- `issueDate` y `expiryDate`: Fecha de emisión y vigencia de 12 meses cuando aplique actualización de tecnología.
- `signatureHmac`: Firma digital generada con clave secreta de la academia.
- `status`: `VALID`, `EXPIRED`, `REVOKED`.

El portal de verificación permite a cualquier estudio o creador verificar la validez de un certificado en tiempo real mediante la URL:
`https://liveluxury.co/verify-cert?id=CERT-LUX-XXXXXX`
