# Auditoría y Cierre de FASE 17: Internacionalización y Control por Mercados

## 1. Auditoría de Geobloqueo Estricto y Mercados (Reglas 7 y 11)
- **Mercado Exclusivo Colombia (`CO`)**:
  - En cumplimiento de las directrices maestras (Regla 7 y 11), Colombia (`CO`) está configurado como el único mercado activo y legalmente autorizado.
  - Todo intento de conexión originado fuera de `CO` o con país no determinado es rechazado en servidor con código HTTP `403 GEO_BLOCKED_COUNTRY`.
  - La pantalla de bloqueo territorial entrega una advertencia formal y clara en el idioma del solicitante (`compliance_geo_blocked`), garantizando que jamás se exponga contenido explícito para adultos a usuarios bloqueados.
- **Invariante de Moneda TEST**:
  - Todos los formateadores monetarios operan exclusivamente sobre créditos de prueba (`TEST`), bloqueando cualquier denominación fiduciaria real.

## 2. Auditoría de Internacionalización (i18n) y Accesibilidad (WCAG 2.2 AA)
- **Soporte Multi-Idioma (ES / EN / PT)**:
  - Diccionarios completos y tipados para Español (`es`, base predeterminada), Inglés (`en`) y Portugués (`pt`), abarcando textos legales (+18), avisos de streaming, advertencias de moderación de chat, facturación por minuto y billetera.
- **Resolución Determinista**:
  - Orden de prelación auditado: parámetro de consulta (`?lang=`) > preferencia de usuario en perfil > cabecera HTTP `Accept-Language` > idioma base (`es`).
- **Interfaces Accesibles Frontend**:
  - Selector de idioma en barra de herramientas (`role="toolbar"`, `aria-pressed`, etiquetas descriptivas y foco visual accesible).
  - Pantalla amigable de geobloqueo estructurada con `role="main"`, `aria-labelledby`, alertas de accesibilidad (`role="alert"`, `aria-live="assertive"`) y contraste superior a los mínimos WCAG 2.2 AA.

## 3. Evidencia de Pruebas Automatizadas
- Comando de verificación: `node --test src/core/*.test.ts apps/**/*.test.ts packages/**/*.test.ts`
- Total acumulado: **264 pruebas pasadas sin errores** (14 pruebas específicas de internacionalización en 17.A, 17.B y 17.C).
- Fase 17 cerrada formalmente. Proyecto preparado para la integración de microservicio Python / FastAPI (Fase 18).
