# PLAN DE CORRECCIONES PRIORIZADO & HOJA DE RUTA DE REMEDIACIÓN
## FASE 47 — ENTERPRISE LAUNCH READINESS 28.0
### ACCIONES CORRECTIVAS Y PREPARACIÓN OPERATIVA PREVIA AL DESPLIEGUE PRODUCTIVO

---

### 1. ESTRUCTURA DE REMEDIACIÓN POR ETAPAS

Para garantizar una transición ordenada hacia la producción comercial sin poner en riesgo la integridad financiera ni legal de la plataforma, el plan se estructura en tres etapas secuenciales:

```
ETAPA 1: Remediación de Bloqueadores Críticos Externos (P0)
   └── Firma de pasarelas adultas (CCBill/Segpay), verificación KYC oficial (Sumsub).
ETAPA 2: Aprovisionamiento de Infraestructura Cloud Dedicada (P1)
   └── Servidores Hetzner/LeaseWeb con WebRTC SFU MediaMTX y clúster PostgreSQL gestionado.
ETAPA 3: Despliegue en Beta Cerrada (Stage 3) & Pruebas con Usuarios Reales
   └── Onboarding controlado de 15 modelos colombianas y 100 espectadores con invitación.
```

---

### 2. MATRIZ DETALLADA DE TAREAS DE REMEDIACIÓN

#### Tarea REM-001 (Prioridad P0 — Bloqueador Comercial)
- **Módulo**: Pasarelas de Pago & Checkout
- **Problema**: Cuentas comerciales adquirentes para adultos no formalizadas.
- **Causa Confirmada**: Procesamiento de alto riesgo requiere suscripción de contrato mercantil con CCBill, Segpay o Epoch.
- **Evidencia**: `apps/api/src/payments/adult-gateways.ts` opera con adaptadores en modo Sandbox.
- **Impacto**: No se pueden procesar cobros reales con tarjeta de crédito en moneda fiduciaria.
- **Solución Propuesta**: Formalizar persona jurídica (SAS o LLC), enviar documentación de incorporación y obtener credenciales de producción para CCBill/Segpay.
- **Riesgos**: Tiempos de underwriting de 2 a 4 semanas por parte del banco adquirente.
- **Pruebas de Validación**: Ejecutar una compra real de \$10 USD en producción y verificar acreditación exacta en billetera.
- **Responsable**: Dirección Legal y Financiera.
- **Estado Actual**: **PENDIENTE FIRMA MERCANTIL**.

#### Tarea REM-002 (Prioridad P0 — Bloqueador Legal)
- **Módulo**: Compliance & Identidad
- **Problema**: Verificación de identidad con API comercial no conectada.
- **Causa Confirmada**: Falta suscripción de producción con Sumsub o Veriff para cotejo automático con cédulas de Colombia.
- **Evidencia**: `packages/database/postgres-kyc-repository.ts` utiliza evaluación de hash local y score sintético.
- **Impacto**: Riesgo de suplantación o registro de menores si se abre al público masivo sin verificación oficial.
- **Solución Propuesta**: Contratar paquete de verificaciones de Sumsub / Veriff y cargar API Keys productivas en `.env`.
- **Riesgos**: Costo por verificación (\$1.20 - \$2.00 USD por documento).
- **Pruebas de Validación**: Verificar 5 modelos de prueba reales y comprobar registro de aprobación en `model_verifications`.
- **Responsable**: Oficial de Cumplimiento (Compliance Officer).
- **Estado Actual**: **PENDIENTE CONTRATACIÓN**.

#### Tarea REM-003 (Prioridad P1 — Bloqueador de Streaming)
- **Módulo**: Streaming & Servidores SFU
- **Problema**: Despliegue de clúster WebRTC MediaMTX con IPs públicas y puertos UDP abiertos.
- **Causa Confirmada**: El servidor actual opera en red local sin servidores STUN/TURN públicos para atravesar NATs complejos.
- **Evidencia**: `apps/api/src/streaming/live-streaming-orchestrator.ts` apunta a endpoints de desarrollo.
- **Impacto**: Espectadores detrás de firewalls corporativos o redes celulares 4G/5G podrían sufrir fallos de conexión WebRTC.
- **Solución Propuesta**: Provisionar servidor dedicado en Hetzner (Alemania/Helsinki) o LeaseWeb (Miami) y configurar MediaMTX con certificados SSL y coturn.
- **Riesgos**: Costos fijos mensuales (\$75 - \$220 USD/mes).
- **Pruebas de Validación**: Transmitir desde un teléfono celular con datos móviles 4G y recibir video a 1080p60 en un navegador externo.
- **Responsable**: Ingeniero de Infraestructura / DevOps.
- **Estado Actual**: **ESPECIFICADO Y LISTO PARA PROVISIONAR**.

#### Tarea REM-004 (Prioridad P1 — Persistencia de Base de Datos)
- **Módulo**: Base de Datos PostgreSQL
- **Problema**: Configuración de clúster gestionado con copias de seguridad continuas (WAL archiving).
- **Causa Confirmada**: Se requiere garantizar RPO < 1 hora y RTO < 2 horas ante incidentes de hardware.
- **Evidencia**: `packages/database/schema.sql` listo para ejecución pero requiere instancia remota.
- **Impacto**: Riesgo de pérdida de datos en caso de corrupción del disco del host local.
- **Solución Propuesta**: Configurar PostgreSQL 15 en servidor con almacenamiento NVMe en RAID-1 y script de dump automatizado hacia Wasabi S3.
- **Riesgos**: Mantenimiento de copias y rotación de claves.
- **Pruebas de Validación**: Ejecutar una prueba de restauración completa (`pg_restore`) a partir de un respaldo y verificar que 1025 tests sigan pasando.
- **Responsable**: Administrador de Base de Datos (DBA).
- **Estado Actual**: **AUTOMATIZADO EN DOCKER-COMPOSE**.

---

### 3. CRONOGRAMA ESTIMADO HACIA EL LANZAMIENTO COMERCIAL

| Semana | Hito Principal | Dependencias | Criterio de Aprobación |
| :--- | :--- | :--- | :--- |
| **Semana 1** | Aprovisionamiento de servidor cloud y base de datos PostgreSQL | Tarjeta de crédito corporativa | API respondiendo en dominio HTTPS con certificado SSL válido |
| **Semana 2** | Despliegue de clúster MediaMTX SFU y pruebas de streaming 4G | Servidor Hetzner/LeaseWeb | Retorno audiovisual fluido con latencia medida < 300ms |
| **Semana 3** | Envío de solicitudes de underwriting a CCBill y Sumsub | Documentos legales de la empresa | Recepción de credenciales de Sandbox/Producción |
| **Semana 4** | Lanzamiento de **Beta Cerrada (Stage 3)** con 15 creadoras invitadas | Aprobación de modelos piloto | 100 horas de streaming sin caídas y 0 discrepancias contables |
| **Semana 6** | Aprobación comercial de CCBill y activación de dinero real | Dictamen favorable de pasarela | Primera compra real procesada con éxito |
