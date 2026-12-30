# EMAIL_NOTIFICATIONS_AUDIT_REPORT.md — Auditoría de Correos Electrónicos, Notificaciones y Automatizaciones

**Fecha:** 2026-12-30  
**URL de Referencia:** `https://liveluxury-beta-81435484397.us-east1.run.app/#room`  
**Alcance:** Proveedor SMTP/API de correo, SPF/DKIM/DMARC, plantillas, correos automáticos, notificaciones internas en tiempo real, preferencias y aislamiento por rol.

---

## 1. Inventario Real de Correos Electrónicos (SMTP / API) y DNS

- **Proveedor SMTP / API de Envío:** **No implementado** (`0` integraciones de `nodemailer`, `resend`, `sendgrid`, `AWS SES` o transporte SMTP en `apps/api/src/` o `src/`).
- **Plantillas de Correo HTML & Enlaces de Recuperación / Verificación:** **No implementado**.
- **SPF, DKIM, DMARC y Pruebas de Entrega Gmail/Outlook:** **No verificable / No implementado** (sin dominio SMTP saliente ni proveedor transaccional configurado).
- **Privacidad de Direcciones de Correo en Backend (`Funcionando`):**
  - `AuthService.getLoginAuditLog()` enmascara correos (`vi***@demo.com`).
  - `GET /api/v1/users/dashboard` exige sesión en `strictAuth` (`401`), bloquea `?userId=` ajeno (`403`) y enmascara `account.email` si no coincide el titular.

### Tabla Honesta de Estado de Correos Automáticos
| Flujo de Correo | Estado Real | Motivo / Evidencia |
|---|---|---|
| Registro / Verificación de correo / Bienvenida | **No implementado** | El registro crea usuario en memoria (`AuthService`) sin despacho SMTP |
| Recuperación / Cambio de contraseña / Cambio de correo | **No implementado** | No existe flujo de token por email ni servidor SMTP |
| Inicio de sesión sospechoso / Alertas de seguridad por email | **No implementado** | Se registra en `loginAuditLog` interno sin envío de email |
| Suspensión / Reactivación / Invitaciones estudio por email | **No implementado** | Estado en memoria/API sin notificación SMTP |
| Suscripciones / Pagos / Recargas / Propinas / Retiros por email | **No implementado** | `PAYMENT_MODE=sandbox`; sin recibos por correo |

---

## 2. Sistema de Notificaciones Internas, Bandeja y Preferencias

| Módulo | Estado Real | Detalles Técnicos Verificados |
|---|---|---|
| **Notificaciones Internas (`CommunicationOpsEngine`)** | **Funcionando** | `NotificationRecord89`, contadores `unreadTotal`, ocultamiento de vista previa en notificaciones privadas (`CH-16`), bloqueo `muteNotifications` |
| **Aislamiento de Notificaciones (`/api/v1/communication-ops/*`)** | **Funcionando (Endurecido)** | Corregido en esta auditoría: exige sesión bajo `strictAuth` (`401`) y toma `userId`/`role` exclusivamente de `session` |
| **Bandeja y Mensajes Privados (`/api/v1/communication/inbox`, `/messages`)** | **Funcionando (Endurecido)** | Exige sesión (`401`), bloquea lectura cruzada (`403`) |
| **Preferencias CRM & Opt-Out (`CreatorFanCrmLoyaltyEngine`)** | **Funcionando** | Separa seguimiento de consentimiento promocional y respeta `optOut` inmediato |
| **Dropdown Header UI (`#header-notif-dropdown`)** | **Funcionando parcialmente** | Muestra tarjetas de vista previa en cliente; no sincroniza aún en tiempo real contra API por sesión multi-dispositivo |

---

## 3. Corrección Aplicada y Evidencia de Pruebas (Tras Última Edición)

- **Corrección (`apps/api/src/main.ts`):** `/api/v1/communication-ops/*` ya no confía en `?userId=` ni `?role=ADMIN` enviados desde el cliente cuando existe sesión o `ENFORCE_STRICT_SESSION_AUTH=true` (`401` sin sesión).
- **Suite Focalizada (`streaming-chat-privacy.test.ts` + `communication-ops` + `smart-communication`):** `7/7` **PASS** (`0` fallos).
- **Regresión Completa Node.js (`npm test`):** `1850/1850` **PASS** en `147` suites (`0` fallos, `26.64s`).

---

## 4. Automatizaciones Pendientes Pre-Producción

1. Integrar proveedor transaccional SMTP/API (p. ej. Resend / Postmark / SES) con cola asíncrona, reintentos e idempotencia por `eventId`.
2. Configurar DNS (`SPF`, `DKIM`, `DMARC` en modo `p=quarantine`/`reject`) en el dominio remitente oficial.
3. Implementar plantillas HTML responsivas con marca LiveLuxury para verificación de correo, recuperación segura de contraseña (token de un solo uso con expiración), alertas de seguridad y liquidaciones.
