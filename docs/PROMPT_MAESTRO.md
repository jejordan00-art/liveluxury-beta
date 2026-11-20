# PROMPT MAESTRO V3 — STREAMING INTERNACIONAL CON FRONTEND PREMIUM, IA Y PYTHON

**Naturaleza:** especificación para construir por fases; no es software implementado.
**Mercado principal:** Colombia. **Expansión:** país por país con aprobación.
**Modalidades:** público gratuito y privado por minuto.

## Visión y alcance
Plataforma de streaming para adultos, Colombia como mercado principal y disponibilidad internacional solo en países aprobados. Dos modalidades: transmisiones públicas gratuitas con propinas y sesiones privadas de pago por minuto. Experiencias diferenciadas para espectadores, modelos/creadores y personal administrativo. No clonar marcas o interfaces existentes. El MVP debe operar primero con datos de demostración y dinero de prueba. Todo contenido adulto requiere controles de acceso por edad y región adecuados, verificaciones de identidad y consentimiento de todos los participantes y moderación efectiva.

## Arquitectura
Frontend Next.js App Router + React + TypeScript estricto + Tailwind CSS + componentes accesibles shadcn/ui/Radix; backend NestJS + PostgreSQL + Prisma + Redis; streaming WebRTC con LiveKit; Python FastAPI como microservicio auxiliar de IA desde fase 18. Docker Compose local, CI, observabilidad y migraciones. NestJS es fuente de verdad de identidad, roles, regiones, dinero, acceso multimedia y auditoría. Python nunca autoriza pagos ni transmisiones. API versionada, esquemas de validación, permisos comprobados en servidor y tokens multimedia efímeros. Elegir versiones actuales compatibles al implementar.

## Frontend premium
Diseño original, profesional, mobile-first, rápido, intuitivo, con modo claro y oscuro, componentes reutilizables y accesibilidad WCAG 2.2 AA como objetivo sujeto a auditoría. Crear tokens semánticos de color, espaciado, tipografía, elevación, radios, foco y movimiento reducido. No mostrar botones inertes: deshabilitar o etiquetar DEMO. Estados de carga, vacío, error, desconexión, bloqueo de región, edad pendiente, verificación pendiente y pago pendiente. Navegación clara, buscador, filtros, tarjetas, favoritos, perfiles, sala pública, solicitud privada y billetera para espectadores. Para modelos: onboarding por pasos, dashboard, estudio de transmisión, prueba de cámara y micrófono, estado en vivo, solicitudes, tarifas, ingresos y privacidad. Admin: tablas, casos, auditoría, conciliación, permisos y alertas. Adaptar a móviles compactos, tabletas, portátiles y escritorio; teclado, lector de pantalla, zoom y foco visible. Medir LCP, INP y CLS en condiciones reales.

## Flujos
Espectador: portada neutra → control de edad/región → registro → descubrir → perfil → sala pública → seguir/propina → historial. Privado: tarifa visible → solicitud → aceptación → confirmación de saldo → sesión exclusiva → contador de servidor → finalizar → recibo. Modelo: registro → verificación y consentimiento → perfil artístico → privacidad y tarifas → prueba de dispositivos → directo → moderación y privados → finalizar → ganancias. Administración: reporte → revisión humana → acción proporcional → registro → apelación. Contemplar red lenta, saldo insuficiente, revocación, cancelación, falta de permisos y reconexión.

## Sistema de diseño
Tokens: canvas, surface, surface-raised, text-primary, text-muted, accent, border, focus, danger, success, warning; spacing base 4px, radios sm/md/lg/xl y escala tipográfica consistente. Componentes: Button, IconButton, Input, Select, FormField, Dialog, Drawer, Tabs, Toast, Alert, Skeleton, EmptyState, CreatorCard, StreamCard, VideoShell, ChatFeed, ChatComposer, TipDialog, PriceDisclosure, BalanceChip, SessionTimer, DeviceSelector, NetworkStatus, StopStreamAction, DataTable, Pagination y AgeGateScreen. Diseñar prototipos y validar tareas antes de elegir estética final. Evitar efectos que distraigan o escondan controles de seguridad. Localización desde el comienzo con cadenas externas.

## Mapa de pantallas
Rutas previstas: /, /age-check, /auth/login, /auth/signup, /auth/recovery, /discover, /live, /creators/[slug], /rooms/[id], /private/request/[id], /private/session/[id], /wallet, /wallet/history, /following, /settings, /creator/onboarding, /creator/dashboard, /creator/studio, /creator/profile, /creator/prices, /creator/earnings, /creator/payouts, /creator/safety, /moderation/queue, /moderation/case/[id], /admin, /help, /safety, /legal, /status. Cada ruta debe tener permisos por rol, edad y región evaluados en servidor, y estados de carga/error/sin permiso. Prohibido precargar medios restringidos detrás de una capa visual.

## Streaming
LiveKit/WebRTC con permisos de publicación y reproducción diferenciados, salas públicas y privadas, expiración y revocación de tokens. El Studio muestra preview local, selección de cámara/micrófono, señal de red, inicio/pausa/finalizar, chat, bloqueos y botón de emergencia siempre visible. Reconexión segura y estado inequívoco; no grabar por defecto. Pruebas de acceso indebido, caída de red, cambios de consentimiento y finalización inmediata. Medir costos de egreso, TURN y calidad.

## Créditos y privados
Billetera de prueba inicialmente. Ledger de doble entrada, cantidades exactas, idempotencia, asientos atómicos, reservas, comisiones, reversos y conciliación. Privados con precio claro antes de confirmar, aceptación del creador, inicio facturable controlado por servidor, finalización inmediata y recibo. Pruebas de doble cobro, eventos duplicados, saldo insuficiente, caída de conexión y disputas. Pasarelas reales solo después de aceptación contractual explícita del modelo de negocio para entidad colombiana, adultos, tokens, privados y retiros.

## Seguridad y cumplimiento
Bloquear por defecto mercados pendientes. Verificación apropiada de edad para espectadores y edad, identidad y consentimiento para todas las personas en cámara. Prohibir menores y contenido no consentido. RBAC en servidor, MFA administrativo, cifrado, retención mínima, controles de privacidad, reportes, revisión humana y apelaciones. No guardar documentos o material íntimo innecesariamente; no grabación automática. Contratos de proveedores de hosting/video/pagos/IA y asesoría legal por país antes de producción. Datos de prueba sintéticos. Pruebas de autorización, privacidad, antiabuso, inyección y seguridad del ledger.

## IA y Python
Python/FastAPI desde fase 18, conectado internamente a NestJS con autenticación, cuotas, timeouts, métricas y apagado. IA para moderación textual asistida, traducción opt-in, sugerencias no explícitas para perfiles, soporte limitado, recomendaciones y analítica agregada. Revisión humana para decisiones graves. No enviar video íntimo, documentos de identidad, biometría o datos bancarios a modelos externos sin base legal, contratos y autorización. Tratar texto de chats como entrada no confiable; impedir prompt injection y herramientas administrativas. No alterar dinero ni permisos mediante IA. Probar fallos y fallback.

## Internacionalización
Colombia principal, habilitar países uno por uno tras evaluación legal y comercial. Interfaz inicialmente español latinoamericano, preparada para inglés y portugués; diccionarios de traducción, plurales, fechas UTC internamente y zonas horarias en presentación, formatos de moneda COP/USD/EUR. No inventar tipos de cambio. Bloqueo por región tanto en frontend como servidor. Permisos de distribución y pago independientes por mercado.

## Calidad y pruebas
Por cada pantalla: móvil/desktop, zoom 200%, teclado, lector de pantalla, contraste, estados loading/empty/error/offline/restricted, permisos y localización. Playwright para flujos, unit tests de lógica, tests de API, carga y reconexión. Objetivos orientativos LCP ≤2.5s, INP ≤200ms, CLS ≤0.1; medir antes de afirmar. Pruebas con adultos autorizados, incluyendo modelos. Ningún mock puede presentarse como integración real. Documentar comandos ejecutados y resultados reales.

## Ahorro de tokens
Una sola subtarea por ejecución. Leer AGENTS.md, PROJECT_STATE.md, DECISIONS.md y únicamente secciones pertinentes. Microplan ≤8 líneas y cierre ≤20 líneas. Escribir código directamente a archivos, no imprimir archivos completos. No instalar dependencias innecesarias. Usar componentes y fixtures reutilizables. Registrar próxima tarea exacta, pruebas, bloqueos y decisiones. No adelantar fases. Presupuestar por separado tokens del agente, inferencia IA de la plataforma y streaming/infraestructura.

## Roadmap detallado: 25 fases (0–24)
Cada fase se divide en subtareas A/B/C/D pequeñas. El agente ejecuta solo la subtarea solicitada, verifica criterios y se detiene.

### FASE 0: Alcance, riesgos y arquitectura
**Resultado:** MVP, roles, cumplimiento y decisiones.
- 0.A: definir requisitos, dependencias, estados y criterios de aceptación de este módulo.
- 0.B: implementar el primer flujo vertical pequeño con archivos mínimos y estados de error.
- 0.C: completar integración pertinente y pruebas automatizadas o manuales verificables.
- 0.D: revisar accesibilidad, seguridad, documentación, costos y cerrar fase solo con evidencia.
**Bloqueo:** no simular aprobaciones de edad, identidad, país, proveedor o dinero real.

### FASE 1: Monorepo y bases
**Resultado:** Next.js, NestJS, PostgreSQL y entorno local.
- 1.A: definir requisitos, dependencias, estados y criterios de aceptación de este módulo.
- 1.B: implementar el primer flujo vertical pequeño con archivos mínimos y estados de error.
- 1.C: completar integración pertinente y pruebas automatizadas o manuales verificables.
- 1.D: revisar accesibilidad, seguridad, documentación, costos y cerrar fase solo con evidencia.
**Bloqueo:** no simular aprobaciones de edad, identidad, país, proveedor o dinero real.

### FASE 2: Investigación UX y diseño
**Resultado:** flujos, mapa de pantallas, tokens.
- 2.A: definir requisitos, dependencias, estados y criterios de aceptación de este módulo.
- 2.B: implementar el primer flujo vertical pequeño con archivos mínimos y estados de error.
- 2.C: completar integración pertinente y pruebas automatizadas o manuales verificables.
- 2.D: revisar accesibilidad, seguridad, documentación, costos y cerrar fase solo con evidencia.
**Bloqueo:** no simular aprobaciones de edad, identidad, país, proveedor o dinero real.

### FASE 3: Sistema de diseño
**Resultado:** componentes accesibles, temas y navegación.
- 3.A: definir requisitos, dependencias, estados y criterios de aceptación de este módulo.
- 3.B: implementar el primer flujo vertical pequeño con archivos mínimos y estados de error.
- 3.C: completar integración pertinente y pruebas automatizadas o manuales verificables.
- 3.D: revisar accesibilidad, seguridad, documentación, costos y cerrar fase solo con evidencia.
**Bloqueo:** no simular aprobaciones de edad, identidad, país, proveedor o dinero real.

### FASE 4: Portada y acceso frontend
**Resultado:** portada neutra, estados de edad y autenticación DEMO.
- 4.A: definir requisitos, dependencias, estados y criterios de aceptación de este módulo.
- 4.B: implementar el primer flujo vertical pequeño con archivos mínimos y estados de error.
- 4.C: completar integración pertinente y pruebas automatizadas o manuales verificables.
- 4.D: revisar accesibilidad, seguridad, documentación, costos y cerrar fase solo con evidencia.
**Bloqueo:** no simular aprobaciones de edad, identidad, país, proveedor o dinero real.

### FASE 5: Descubrimiento espectador frontend
**Resultado:** directorio, filtros, perfiles y favoritos DEMO.
- 5.A: definir requisitos, dependencias, estados y criterios de aceptación de este módulo.
- 5.B: implementar el primer flujo vertical pequeño con archivos mínimos y estados de error.
- 5.C: completar integración pertinente y pruebas automatizadas o manuales verificables.
- 5.D: revisar accesibilidad, seguridad, documentación, costos y cerrar fase solo con evidencia.
**Bloqueo:** no simular aprobaciones de edad, identidad, país, proveedor o dinero real.

### FASE 6: Dashboard creador frontend
**Resultado:** onboarding, perfil, tarifas y ganancias DEMO.
- 6.A: definir requisitos, dependencias, estados y criterios de aceptación de este módulo.
- 6.B: implementar el primer flujo vertical pequeño con archivos mínimos y estados de error.
- 6.C: completar integración pertinente y pruebas automatizadas o manuales verificables.
- 6.D: revisar accesibilidad, seguridad, documentación, costos y cerrar fase solo con evidencia.
**Bloqueo:** no simular aprobaciones de edad, identidad, país, proveedor o dinero real.

### FASE 7: Studio creador frontend
**Resultado:** dispositivos, controles y solicitudes DEMO.
- 7.A: definir requisitos, dependencias, estados y criterios de aceptación de este módulo.
- 7.B: implementar el primer flujo vertical pequeño con archivos mínimos y estados de error.
- 7.C: completar integración pertinente y pruebas automatizadas o manuales verificables.
- 7.D: revisar accesibilidad, seguridad, documentación, costos y cerrar fase solo con evidencia.
**Bloqueo:** no simular aprobaciones de edad, identidad, país, proveedor o dinero real.

### FASE 8: Salas y pagos frontend
**Resultado:** sala, privado y billetera DEMO.
- 8.A: definir requisitos, dependencias, estados y criterios de aceptación de este módulo.
- 8.B: implementar el primer flujo vertical pequeño con archivos mínimos y estados de error.
- 8.C: completar integración pertinente y pruebas automatizadas o manuales verificables.
- 8.D: revisar accesibilidad, seguridad, documentación, costos y cerrar fase solo con evidencia.
**Bloqueo:** no simular aprobaciones de edad, identidad, país, proveedor o dinero real.

### FASE 9: Autenticación y RBAC backend
**Resultado:** sesiones, roles y permisos.
- 9.A: definir requisitos, dependencias, estados y criterios de aceptación de este módulo.
- 9.B: implementar el primer flujo vertical pequeño con archivos mínimos y estados de error.
- 9.C: completar integración pertinente y pruebas automatizadas o manuales verificables.
- 9.D: revisar accesibilidad, seguridad, documentación, costos y cerrar fase solo con evidencia.
**Bloqueo:** no simular aprobaciones de edad, identidad, país, proveedor o dinero real.

### FASE 10: Edad, identidad y consentimiento
**Resultado:** proveedor aprobado o bloqueo explícito.
- 10.A: definir requisitos, dependencias, estados y criterios de aceptación de este módulo.
- 10.B: implementar el primer flujo vertical pequeño con archivos mínimos y estados de error.
- 10.C: completar integración pertinente y pruebas automatizadas o manuales verificables.
- 10.D: revisar accesibilidad, seguridad, documentación, costos y cerrar fase solo con evidencia.
**Bloqueo:** no simular aprobaciones de edad, identidad, país, proveedor o dinero real.

### FASE 11: Creadores y directorio API
**Resultado:** perfiles autorizados, búsqueda y seguimiento.
- 11.A: definir requisitos, dependencias, estados y criterios de aceptación de este módulo.
- 11.B: implementar el primer flujo vertical pequeño con archivos mínimos y estados de error.
- 11.C: completar integración pertinente y pruebas automatizadas o manuales verificables.
- 11.D: revisar accesibilidad, seguridad, documentación, costos y cerrar fase solo con evidencia.
**Bloqueo:** no simular aprobaciones de edad, identidad, país, proveedor o dinero real.

### FASE 12: Streaming público
**Resultado:** LiveKit, tokens y reconexión.
- 12.A: definir requisitos, dependencias, estados y criterios de aceptación de este módulo.
- 12.B: implementar el primer flujo vertical pequeño con archivos mínimos y estados de error.
- 12.C: completar integración pertinente y pruebas automatizadas o manuales verificables.
- 12.D: revisar accesibilidad, seguridad, documentación, costos y cerrar fase solo con evidencia.
**Bloqueo:** no simular aprobaciones de edad, identidad, país, proveedor o dinero real.

### FASE 13: Chat y moderación
**Resultado:** eventos, reportes y revisión humana.
- 13.A: definir requisitos, dependencias, estados y criterios de aceptación de este módulo.
- 13.B: implementar el primer flujo vertical pequeño con archivos mínimos y estados de error.
- 13.C: completar integración pertinente y pruebas automatizadas o manuales verificables.
- 13.D: revisar accesibilidad, seguridad, documentación, costos y cerrar fase solo con evidencia.
**Bloqueo:** no simular aprobaciones de edad, identidad, país, proveedor o dinero real.

### FASE 14: Ledger y billetera TEST
**Resultado:** asientos, propinas simuladas y reversos.
- 14.A: definir requisitos, dependencias, estados y criterios de aceptación de este módulo.
- 14.B: implementar el primer flujo vertical pequeño con archivos mínimos y estados de error.
- 14.C: completar integración pertinente y pruebas automatizadas o manuales verificables.
- 14.D: revisar accesibilidad, seguridad, documentación, costos y cerrar fase solo con evidencia.
**Bloqueo:** no simular aprobaciones de edad, identidad, país, proveedor o dinero real.

### FASE 15: Privados por minuto TEST
**Resultado:** solicitudes, sala exclusiva, contador servidor.
- 15.A: definir requisitos, dependencias, estados y criterios de aceptación de este módulo.
- 15.B: implementar el primer flujo vertical pequeño con archivos mínimos y estados de error.
- 15.C: completar integración pertinente y pruebas automatizadas o manuales verificables.
- 15.D: revisar accesibilidad, seguridad, documentación, costos y cerrar fase solo con evidencia.
**Bloqueo:** no simular aprobaciones de edad, identidad, país, proveedor o dinero real.

### FASE 16: Admin, soporte y finanzas
**Resultado:** casos, conciliación y auditoría.
- 16.A: definir requisitos, dependencias, estados y criterios de aceptación de este módulo.
- 16.B: implementar el primer flujo vertical pequeño con archivos mínimos y estados de error.
- 16.C: completar integración pertinente y pruebas automatizadas o manuales verificables.
- 16.D: revisar accesibilidad, seguridad, documentación, costos y cerrar fase solo con evidencia.
**Bloqueo:** no simular aprobaciones de edad, identidad, país, proveedor o dinero real.

### FASE 17: Internacionalización y países
**Resultado:** ES/EN/PT, moneda, controles por mercado.
- 17.A: definir requisitos, dependencias, estados y criterios de aceptación de este módulo.
- 17.B: implementar el primer flujo vertical pequeño con archivos mínimos y estados de error.
- 17.C: completar integración pertinente y pruebas automatizadas o manuales verificables.
- 17.D: revisar accesibilidad, seguridad, documentación, costos y cerrar fase solo con evidencia.
**Bloqueo:** no simular aprobaciones de edad, identidad, país, proveedor o dinero real.

### FASE 18: Python y FastAPI
**Resultado:** servicio IA base, autenticación y métricas.
- 18.A: definir requisitos, dependencias, estados y criterios de aceptación de este módulo.
- 18.B: implementar el primer flujo vertical pequeño con archivos mínimos y estados de error.
- 18.C: completar integración pertinente y pruebas automatizadas o manuales verificables.
- 18.D: revisar accesibilidad, seguridad, documentación, costos y cerrar fase solo con evidencia.
**Bloqueo:** no simular aprobaciones de edad, identidad, país, proveedor o dinero real.

### FASE 19: IA moderación y soporte
**Resultado:** clasificación asistida, revisión humana.
- 19.A: definir requisitos, dependencias, estados y criterios de aceptación de este módulo.
- 19.B: implementar el primer flujo vertical pequeño con archivos mínimos y estados de error.
- 19.C: completar integración pertinente y pruebas automatizadas o manuales verificables.
- 19.D: revisar accesibilidad, seguridad, documentación, costos y cerrar fase solo con evidencia.
**Bloqueo:** no simular aprobaciones de edad, identidad, país, proveedor o dinero real.

### FASE 20: IA traducción y asistente
**Resultado:** opt-in, sugerencias para creadores.
- 20.A: definir requisitos, dependencias, estados y criterios de aceptación de este módulo.
- 20.B: implementar el primer flujo vertical pequeño con archivos mínimos y estados de error.
- 20.C: completar integración pertinente y pruebas automatizadas o manuales verificables.
- 20.D: revisar accesibilidad, seguridad, documentación, costos y cerrar fase solo con evidencia.
**Bloqueo:** no simular aprobaciones de edad, identidad, país, proveedor o dinero real.

### FASE 21: IA recomendaciones y analítica
**Resultado:** alertas y datos agregados.
- 21.A: definir requisitos, dependencias, estados y criterios de aceptación de este módulo.
- 21.B: implementar el primer flujo vertical pequeño con archivos mínimos y estados de error.
- 21.C: completar integración pertinente y pruebas automatizadas o manuales verificables.
- 21.D: revisar accesibilidad, seguridad, documentación, costos y cerrar fase solo con evidencia.
**Bloqueo:** no simular aprobaciones de edad, identidad, país, proveedor o dinero real.

### FASE 22: Pagos reales condicionales
**Resultado:** solo proveedores y mercados aprobados.
- 22.A: definir requisitos, dependencias, estados y criterios de aceptación de este módulo.
- 22.B: implementar el primer flujo vertical pequeño con archivos mínimos y estados de error.
- 22.C: completar integración pertinente y pruebas automatizadas o manuales verificables.
- 22.D: revisar accesibilidad, seguridad, documentación, costos y cerrar fase solo con evidencia.
**Bloqueo:** no simular aprobaciones de edad, identidad, país, proveedor o dinero real.

### FASE 23: Seguridad, rendimiento y QA
**Resultado:** auditoría, accesibilidad y pruebas integrales.
- 23.A: definir requisitos, dependencias, estados y criterios de aceptación de este módulo.
- 23.B: implementar el primer flujo vertical pequeño con archivos mínimos y estados de error.
- 23.C: completar integración pertinente y pruebas automatizadas o manuales verificables.
- 23.D: revisar accesibilidad, seguridad, documentación, costos y cerrar fase solo con evidencia.
**Bloqueo:** no simular aprobaciones de edad, identidad, país, proveedor o dinero real.

### FASE 24: Piloto y expansión controlada
**Resultado:** soporte, métricas y habilitación gradual.
- 24.A: definir requisitos, dependencias, estados y criterios de aceptación de este módulo.
- 24.B: implementar el primer flujo vertical pequeño con archivos mínimos y estados de error.
- 24.C: completar integración pertinente y pruebas automatizadas o manuales verificables.
- 24.D: revisar accesibilidad, seguridad, documentación, costos y cerrar fase solo con evidencia.
**Bloqueo:** no simular aprobaciones de edad, identidad, país, proveedor o dinero real.

## Comandos operativos
**Inicio:** Lee AGENTS.md, docs/PROJECT_STATE.md y solo la sección de FASE 0 del prompt. Ejecuta únicamente FASE 0.A. Actualiza estado, enumera archivos y pruebas, detente.
**Continuar:** Ejecuta solo FASE X.Y leyendo estado y archivos pertinentes. No adelantes fases, responde máximo 20 líneas.
**Frontend:** Implementa solo la ruta solicitada, mobile-first, accesible, con componentes reutilizables, estados completos y DEMO explícito.
**Corrección:** reproduce un error concreto, corrige parche mínimo, prueba y documenta.
