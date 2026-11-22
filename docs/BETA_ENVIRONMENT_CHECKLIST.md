# BETA ENVIRONMENT CHECKLIST — FASE 48
## CONTROLLED BETA LAUNCH & REAL USER VALIDATION 29.0
### LISTA DE VERIFICACIÓN DE AISLAMIENTO, SEGURIDAD E INFRAESTRUCTURA DEL ENTORNO PILOTO

---

### 1. SEPARACIÓN DE AMBIENTES Y TOPOLOGÍA DE RED

- [x] **Subdominio Aislado:** `beta.liveluxury.co` configurado con registro DNS dedicado, proxy Cloudflare y certificado TLS 1.3 con HSTS estricto.
- [x] **Cero Contaminación con Producción:** Base de datos independiente (`webcam_beta_db`) en clúster PostgreSQL con credenciales criptográficamente aisladas.
- [x] **Región y Red Privada:** Servidores desplegados en red virtual privada (VPC) con acceso SSH limitado exclusivamente a claves ED25519 y VPN de administración.
- [x] **TURN / STUN Dedicado:** Servidores coturn independientes con secreto dinámico HMAC para WebRTC en entorno beta, impidiendo saturación de nodos principales.

---

### 2. GESTIÓN DE SECRETOS Y CONFIGURACIÓN

- [x] **Tokens y Claves API:** Ningún secreto hardcodeado en repositorio. Carga mediante variables de entorno cifradas (`.env.beta`).
- [x] **JWT & Pepper Secrets:** Clave secreta para tokens de sesión y pepper HMAC para KYC generados con 256 bits de entropía mediante `crypto.randomBytes()`.
- [x] **Sandboxes Financieros:** API keys apuntando estrictamente a entornos Sandbox/Test de pasarelas de pago y proveedores de dispersión bancaria.
- [x] **Rotación de Claves:** Procedimiento automatizado para revocación y regeneración de credenciales en caso de alerta de seguridad.

---

### 3. SEGURIDAD Y PROTECCIÓN DE DATOS

- [x] **WAF Activo:** Reglas OWASP Top 10 aplicadas a nivel edge con rate limiting estricto (120 req/min por IP en endpoints de autenticación).
- [x] **Geobloqueo Preventivo:** Restricción por geolocalización IP configurable a nivel de modelo para privacidad territorial (ciudades y departamentos).
- [x] **Políticas de Retención de Logs:** Anonimización de IPs (truncamiento a `/24`) y eliminación automática de registros transitorios tras 14 días.
- [x] **Auditoría de Acceso:** Registro inmutable de cada redención de invitación y cambio de feature flags en base de datos.

---

### 4. MONITORIZACIÓN Y ALERTAS

- [x] **Health Check Dinámico:** Endpoint `/health` supervisa uso de memoria heap, carga de CPU, latencia de base de datos y estado de coturn.
- [x] **Alertas de Incidentes:** Webhooks configurados hacia canal de mando de incidentes para alertas automáticas en eventos P0 o P1.
- [x] **Backup Automatizado:** Respaldos incrementales continuos de la base de datos de pruebas cada 4 horas con retención de 48 horas.
