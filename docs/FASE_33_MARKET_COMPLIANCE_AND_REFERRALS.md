# Fase 33 — Matriz de Cumplimiento Publicitario y Motor de Referidos

### 1. Política de Redes Publicitarias y Restricciones Adultas

Para proteger la reputación del dominio, la infraestructura de pagos y las cuentas corporativas, LiveLuxury Colombia implementa un validador estricto de canales de adquisición publicitaria:

| Red / Plataforma | Categoría | Política de Contenido Adulto | Estado en LiveLuxury | Requisitos Obligatorios |
| :--- | :--- | :--- | :--- | :--- |
| **Google Ads** | Mainstream Search/Display | Prohibido terminantemente (NSFW / Sexually Explicit) | **BLOQUEADO** | Solo permitido landing corporativo B2B institucional de software streaming sin alusión explícita. |
| **Meta Ads (FB/IG)** | Mainstream Social | Prohibido terminantemente (Adult Products / Services) | **BLOQUEADO** | Ningún anuncio de modelos o servicios adultos permitido. |
| **TikTok Ads** | Mainstream Short Video | Prohibido terminantemente | **BLOQUEADO** | Prohibición absoluta de campañas de captación directa. |
| **TrafficJunky** | Adult Ad Network | Permitido y Regulado | **COMPATIBLE / APROBADO** | Banner con aviso 18+, age verification landing, cumplimiento 2257. |
| **ExoClick** | Adult Ad Network | Permitido y Regulado | **COMPATIBLE / APROBADO** | Popunder/Native con consentimiento explícito y advertencia de contenido sensible. |
| **JuicyAds** | Adult Ad Network | Permitido y Regulado | **COMPATIBLE / APROBADO** | Campañas geo-segmentadas, banners certificados. |
| **SEO Orgánico / ASO**| Canales Propios | Permitido con Metadata R-18 | **COMPATIBLE / APROBADO** | Headers `RTA` (Restricted to Adults), meta-tags `rating: adult`. |

---

### 2. Motor de Referidos y Afiliados: Estructura de Comisiones
El programa de referidos ofrece incentivos diferenciados asegurando sostenibilidad financiera:

1. **Programa de Creador a Creador**:
   - Incentivo: 5% del valor de tokens generados por el modelo referido durante los primeros 90 días naturales.
   - Requisito de elegibilidad: El modelo referido debe completar la verificación biométrica KYC en Identity Shield 7.0 y transmitir un mínimo de 10 horas verificadas.
   - Origen de fondos: Subvencionado por la tarifa de plataforma (sin deducir ingresos al modelo referido).

2. **Programa de Estudio a Estudio (B2B)**:
   - Incentivo: 2% del volumen bruto transaccionado del nuevo estudio durante los primeros 180 días.
   - Requisito: Contrato de estudio registrado, verificación de RUT/DIAN y mínimo 3 modelos activos transmitiendo.

3. **Programa de Espectadores**:
   - Incentivo: 25 tokens de bono (sandbox de prueba) cuando el usuario invitado verifique su email y realice su primera adquisición de tokens.

---

### 3. Protocolos de Prevención de Fraude en Referidos
Para impedir el abuso, la colusión y el auto-referido, el motor aplica 5 filtros en tiempo real:

1. **Detección de Auto-Referido (Self-Referral Check)**:
   - Comparación de documento de identidad (RUT / Cédula / Pasaporte), correo electrónico y titularidad de cuenta bancaria.
2. **Análisis de Colisión de Huella Digital y Red**:
   - Mismo IP o subred ASN en el momento del registro.
   - Coincidencia de huella digital de navegador (`canvas`, `webgl`, `audio-fingerprint`).
3. **Umbral de Calificación Mínimo (Activation Gate)**:
   - Los beneficios se encuentran en estado `PENDING_QUALIFICATION` hasta que el referido cumpla los hitos de tiempo de transmisión o consumo de tokens válidos.
4. **Validación Criptográfica y Firma de Atribución**:
   - Cada enlace o código de referido genera un hash firmado con HMAC-SHA256 vinculado al identificador único del afiliado.
5. **Conciliación con el Libro Mayor Contable (Ledger Engine)**:
   - Toda adjudicación de saldo o tokens se registra como transacción de débito/crédito en el sistema de doble partida contable, impidiendo discrepancias o duplicidades.
