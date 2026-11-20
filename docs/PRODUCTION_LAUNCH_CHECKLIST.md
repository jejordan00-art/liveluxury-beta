# Checklist de Despliegue a Producción Comercial

Este documento recopila las tres áreas comerciales, legales y de infraestructura externa requeridas para el lanzamiento definitivo en vivo con dinero real y público general, una vez culminado al 100% el desarrollo de software (Fases 0 a 24).

---

## 1. Contrato de Pasarela de Pagos Reales
- **Objetivo**: Habilitar procesamiento de dinero real y liquidaciones bancarias hacia modelos en Colombia.
- **Acciones Pendientes**:
  - [ ] Seleccionar y firmar contrato comercial con un adquirente o pasarela de pagos autorizada para la industria de entretenimiento de adultos en Colombia (e.g., CCBill, Epoch, Segpay o pasarela local autorizada).
  - [ ] Obtener credenciales de producción (`API_KEY`, `WEBHOOK_SECRET`).
  - [ ] Reemplazar la simulación de Sandbox por la URL del proveedor real en las variables de entorno.
  - [ ] Conmutar la variable de entorno `ENABLE_REAL_PAYMENTS=true` tras aprobación legal y financiera formal (conforme a la Regla 7).
  - [ ] Probar conciliación de liquidaciones bancarias reales (split 80/20 hacia cuentas de creadoras).

---

## 2. Proveedor Comercial de Verificación de Identidad (KYC y Edad)
- **Objetivo**: Automatizar la verificación biométrica de mayoría de edad (18+) y cumplimiento de consentimientos 2257 para creadoras.
- **Acciones Pendientes**:
  - [ ] Contratar el servicio de verificación de identidad con un proveedor certificado internacionalmente (e.g., Veriff, Jumio, Onfido).
  - [ ] Configurar webhooks de verificación de documentos de identidad (cédula de ciudadanía para Colombia, pasaporte) y prueba de vida facial (liveness test).
  - [ ] Integrar las llaves de producción (`KYC_PROVIDER_API_KEY`, `KYC_PROVIDER_SECRET`) en NestJS.
  - [ ] Validar el almacenamiento cifrado y custodia segura de los registros de verificación conforme a la Ley Estatutaria 1581 de 2012 (Habeas Data).

---

## 3. Despliegue de Infraestructura en la Nube
- **Objetivo**: Proveer escalabilidad, alta disponibilidad y baja latencia para transmisiones en vivo WebRTC.
- **Acciones Pendientes**:
  - [ ] **Cluster LiveKit WebRTC**:
    - Desplegar cluster distribuido de servidores LiveKit SFU en la región de nube más cercana a Colombia (e.g., AWS us-east-1 o GCP South America).
    - Configurar dominios y certificados SSL/TLS con rotación automática (Let's Encrypt / Cloudflare).
    - Configurar TURN/STUN para conexiones celulares y redes restringidas.
  - [ ] **Bases de Datos de Producción**:
    - Instanciar PostgreSQL 16 gestionado con replicación multi-zona y copias de seguridad automáticas diarias.
    - Instanciar cluster Redis 7 gestionado para manejo de sesiones E2EE y colas de eventos en tiempo real.
  - [ ] **Microservicio Python FastAPI (IA)**:
    - Desplegar contenedor Docker en ECS/Cloud Run con escalado automático para asistencia y clasificación de texto.
  - [ ] **Red CDN y Cabeceras de Seguridad**:
    - Configurar Cloudflare o CDN con proxy estricto para mitigar ataques DDoS y aplicar las cabeceras HTTP auditadas en la Fase 23 (CSP, HSTS, Permissions-Policy).

---

*Estado actual: Plataforma de software 100% finalizada con 371 pruebas automatizadas aprobadas en entorno local simulado.*
