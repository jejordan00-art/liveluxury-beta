# Hoja de Ruta de Expansión Global — LiveLuxury 8.0 (Fase 27)

Este documento establece la estrategia progresiva y controlada para la apertura de nuevos mercados internacionales.
Conforme a la **Regla 7** de gobernanza del proyecto, ningún mercado internacional operará con dinero real ni estará en estado `HABILITADO` sin la previa aprobación contractual y legal.

---

## 1. Estructura de las 6 Etapas Metodológicas

```
[ ETAPA A: Investigación ]
          │
          ▼
[ ETAPA B: Preparación Técnica ]
          │
          ▼
[ ETAPA C: Validación Normativa & Financiera ]
          │
          ▼
[ ETAPA D: Beta Regional (Sandbox & Controlada) ]
          │
          ▼
[ ETAPA E: Lanzamiento Limitado ]
          │
          ▼
[ ETAPA F: Escalamiento Sostenible ]
```

---

## 2. Definición Detallada por Etapa

### ETAPA A — Investigación y Viabilidad
- **Objetivo:** Determinar la viabilidad jurídica, fiscal y comercial del mercado candidato.
- **Acciones Clave:**
  1. Análisis de regulación sobre entretenimiento adulto digital (ej. Ley 679/2001 Colombia, 18 U.S.C. 2257 EE.UU., Digital Services Act UE).
  2. Identificación de obligaciones tributarias (IVA digital, retenciones, retenciones en la fuente a no residentes).
  3. Mapeo de proveedores de pago aprobados que admitan comercios de alto riesgo en dicha jurisdicción (CCBill, Segpay).
  4. Evaluación del ecosistema local de creadoras, estudios y hábitos de consumo de los espectadores.
- **Entregable:** Informe de Factibilidad y Clasificación del País en estado `EN_REVISION`.

### ETAPA B — Preparación Técnica y Localización
- **Objetivo:** Adaptar el stack técnico para el idioma, moneda, zona horaria e infraestructura regional.
- **Acciones Clave:**
  1. Incorporación del catálogo de traducción multilingüe en `MultilingualEngine`.
  2. Parametrización de monedas locales y reglas de redondeo en `GlobalCurrencyEngine`.
  3. Despliegue o asignación de nodos de borde CDN y WebRTC SFU de baja latencia cercanos al territorio.
  4. Configuración de reglas fiscales en `TaxAndInvoicingEngine` con tasas predeterminadas.
- **Entregable:** Perfil de mercado en estado `CONFIGURADO`.

### ETAPA C — Validación Normativa y Contratos Financieros
- **Objetivo:** Formalizar acuerdos contractuales y verificar el cumplimiento de compliance.
- **Acciones Clave:**
  1. Suscripción y homologación de cuentas de comercio en pasarelas de pago de alto riesgo autorizadas.
  2. Aprobación formal de los términos y condiciones específicos del país por parte de asesores legales locales.
  3. Homologación de proveedores de verificación de identidad (Veriff/Sumsub) con los documentos oficiales de la región.
  4. Firma de políticas de privacidad conforme a las leyes locales (RGPD, LGPD, CCPA, etc.).
- **Entregable:** Dictamen Favorable de Cumplimiento suscrito por Oficial de Cumplimiento.

### ETAPA D — Beta Regional Controlada (Sandbox)
- **Objetivo:** Comprobar la experiencia de usuario y la estabilidad técnica sin riesgo financiero.
- **Acciones Clave:**
  1. Habilitación de acceso restringido a un grupo piloto de modelos verificadas y espectadores de prueba.
  2. Ejecución de compras de paquetes de tokens simulados con pasarelas en modo Sandbox.
  3. Evaluación de latencia de video en tiempo real (RTT < 120ms) y rendimiento del chat traducido en vivo.
  4. Pruebas de estrés y respuesta ante eventos de pánico o solicitudes de retiro de emergencia.
- **Entregable:** Certificado de Pruebas Regionales en estado `EN_PRUEBAS`.

### ETAPA E — Lanzamiento Comercial Limitado
- **Objetivo:** Inicio de operaciones comerciales bajo supervisión continua.
- **Acciones Clave:**
  1. Activación de cobros reales para usuarios mayores de 18 años verificados documentalmente.
  2. Límites preventivos en el volumen diario de transacciones para mitigar riesgo de contracargos.
  3. Monitoreo diario por parte de la mesa de soporte multilingüe y el equipo antifraude.
  4. Liquidaciones quincenales supervisadas manualmente antes de la dispersión final.
- **Entregable:** Mercado promovido formalmente al estado `HABILITADO`.

### ETAPA F — Escalamiento y Optimización Continua
- **Objetivo:** Consolidar el crecimiento del mercado y optimizar márgenes operativos.
- **Acciones Clave:**
  1. Incorporación de métodos de pago alternativos locales (APMs) aprobados para entretenimiento adulto.
  2. Optimización de enrutamiento dinámico de pasarelas para maximizar tasas de aceptación.
  3. Expansión de programas de estudios aliados con el portal KYB internacional.
  4. Análisis de rentabilidad mediante `RegionalCostIntelligence`.

---

## 3. Estado de los Mercados Candidatos (Evaluación Fase 27)

| País | Código ISO | Moneda | Idioma Oficial | Estado Actual | Etapa Alcanzada | Notas y Requisitos Pendientes |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **Colombia** | `CO` | COP | Español | **HABILITADO** | **Etapa E (Operativa)** | Mercado matriz. Pasarelas de prueba, KYC nacional y geobloqueo activos. |
| **Estados Unidos** | `US` | USD | Inglés | **CONFIGURADO** | **Etapa B** | Requiere aprobación comercial final de merchant Segpay/CCBill y cumplimiento 2257. |
| **México** | `MX` | MXN | Español | **EN_REVISION** | **Etapa A** | Evaluación de retenciones fiscales SAT y pasarelas locales. |
| **Brasil** | `BR` | BRL | Portugués | **EN_REVISION** | **Etapa A** | Evaluación de PIX y pasarelas compatibles con entretenimiento adulto. |
| **España** | `ES` | EUR | Español | **CONFIGURADO** | **Etapa B** | Cumplimiento RGPD y verificación de edad estricta en la UE. |
| **Reino Unido** | `GB` | GBP | Inglés | **EN_REVISION** | **Etapa A** | Evaluación del Online Safety Act y requisitos de Age Verification. |
| **Alemania** | `DE` | EUR | Alemán | **RESTRINGIDO** | **Etapa A** | Requisitos estrictos de verificación de edad (KJM) pendientes de integración. |
| **Canadá** | `CA` | CAD | Inglés/Francés | **CONFIGURADO** | **Etapa B** | Evaluación de requisitos provinciales e impuestos GST/HST. |
