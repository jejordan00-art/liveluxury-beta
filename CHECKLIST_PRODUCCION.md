# LISTA DE VERIFICACIÓN PARA LANZAMIENTO A PRODUCCIÓN (CHECKLIST)
## FASE 47 — ENTERPRISE LAUNCH READINESS 28.0
### REQUISITOS TÉCNICOS, LEGALES, FINANCIEROS Y OPERATIVOS PARA PUBLICACIÓN COMERCIAL

---

### 1. REQUISITOS TÉCNICOS & DE INFRAESTRUCTURA

- [x] **Monorepo y Código Fuente**: 1042 pruebas unitarias e integración pasando con 0 errores (1037 Node.js + 5 Python).
- [x] **Arquitectura de Servidor**: Endpoints REST montados para los 64 módulos en `apps/api/src/main.ts`.
- [x] **Esquema de Base de Datos**: Tablas relacionales con restricciones de clave foránea e índices creados en `packages/database/schema.sql`.
- [x] **Seguridad de Contraseñas**: Hash scrypt implementado con entropía y `timingSafeEqual`.
- [x] **PWA & Compatibilidad Móvil**: `manifest.json` y `sw.js` v27.0 configurados con política Zero Data Leak.
- [ ] **Servidor Dedicado en Producción**: Provisionamiento de servidor Hetzner o LeaseWeb con IP pública estática.
- [ ] **Servidor de Streaming WebRTC SFU**: Instalación y configuración de MediaMTX en puerto 8554/8889 con certificados SSL.
- [ ] **Servidor TURN / STUN**: Despliegue de coturn en puertos UDP 3478 y 5349 con credenciales rotativas.
- [ ] **Base de Datos Gestionada**: PostgreSQL 15+ desplegado con backups automatizados cada 24 horas y retención de 30 días.
- [ ] **Dominio y Certificados SSL**: Configuración de DNS con Cloudflare / Let's Encrypt con HTTPS estricto (HSTS).

---

### 2. REQUISITOS LEGALES & DE CUMPLIMIENTO REGULATORIO

- [x] **Age Gate Estricto (18+)**: Bloqueo preventivo de navegación para menores de 18 años conforme a la Ley 679 de 2001.
- [x] **Clasificación Adulta RTA**: Metadatos `RTA-5042-1996-1400-1577-RTA` incrustados en el encabezado HTML para control parental.
- [x] **Libro Mayor USC 2257**: Registro inmutable de transmisiones con firmas criptográficas HMAC para auditoría federal.
- [x] **Consentimiento de Habeas Data**: Política de tratamiento de datos personales conforme a la Ley 1581 de 2012 de Colombia.
- [x] **Protección de Privacidad de Creadoras**: Geobloqueo regional por ciudad (Medellín, Bogotá, Cali, etc.) y purga de coordenadas GPS en fotos.
- [ ] **Constitución Jurídica de la Empresa**: Registro formal de SAS en Cámara de Comercio con RUT y actividad económica afín.
- [ ] **Contrato Oficial con Proveedor KYC**: Suscripción comercial activa con Sumsub o Veriff para cotejo de cédulas en tiempo real.
- [ ] **Términos y Condiciones Firmados por Abogado**: Revisión legal de contratos de adhesión de modelos y espectadores bajo jurisdicción colombiana.

---

### 3. REQUISITOS FINANCIEROS & DE MONETIZACIÓN

- [x] **Ledger de Doble Entrada**: Registro contable inmutable donde cada débito tiene su crédito correspondiente (0 discrepancia).
- [x] **Reparto 80/20 y Acuerdos de Estudio**: Cálculo automatizado de comisiones y retenciones quincenales.
- [x] **Prevención de Ataques ATO en Retiros**: Período de enfriamiento obligatorio de 72 horas ante modificaciones de cuenta bancaria.
- [x] **Regla de 4 Ojos**: Aprobación dual obligatoria para desembolsos que superen los $1,000 USD.
- [x] **Webhooks con Protección Anti-Replay**: Validación de firmas HMAC-SHA256 y ventana temporal de 300 segundos.
- [ ] **Aprobación de Pasarela CCBill / Segpay**: Finalización del proceso de underwriting y cuenta comercial Merchant of Record (MoR) activa.
- [ ] **Canal de Dispersión Bancaria**: Cuenta bancaria corporativa en Colombia con capacidad de transferencias ACH masivas y cuenta Paxum.
- [ ] **Procedimiento de Conciliación Semanal**: Asignación de contador público para conciliar el extracto bancario contra el ledger contable.

---

### 4. REQUISITOS OPERATIVOS & SOPORTE AL CLIENTE

- [x] **Consola de Moderación Humana (HITL)**: Triage de denuncias y revisión de incidentes P0-P3 en tiempo real.
- [x] **Botón de Pánico de Emergencia**: Atajo de teclado `Alt+X` en Creator Studio que corta el stream y apaga periféricos Lovense a 0%.
- [x] **Bandeja de Soporte y Tickets**: Módulo administrativo para atención de disputas y reembolsos justificados.
- [x] **Monitores con Acceso Restringido**: Supervisión técnica de modelos sin permisos de consulta de saldos ni contraseñas.
- [ ] **Equipo de Moderación 24/7**: Contratación y capacitación de moderadores con turnos rotativos para vigilancia continua.
- [ ] **Canal de Denuncias Urgentes NCII**: Correo de contacto prioritario (`abuse@liveluxury.co`) con tiempo de respuesta < 2 horas.

---

### ESTADO DEL CHECKLIST
- Requisitos Técnicos y de Código: **100% CUMPLIDOS A NIVEL DE MONOREPO**.
- Requisitos de Infraestructura Productiva: **PENDIENTES DE DESPLIEGUE EN SERVIDOR DEDICADO**.
- Requisitos Mercantiles y de Pasarelas: **PENDIENTES DE FIRMA DE CONTRATOS EXTERNOS**.
