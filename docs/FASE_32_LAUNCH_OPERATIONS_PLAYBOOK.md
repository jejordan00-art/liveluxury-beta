# Fase 32 — Manual de Operaciones y Protocolos de Despliegue (Playbook)
## LiveLuxury Colombia — Operations, Incident Response & SOPs

### 1. Jerarquía de Incidentes y Escalabilidad Operativa

| Nivel | Definición | Tiempo de Respuesta (SLA) | Responsable Primario | Protocolo de Mitigación |
|---|---|---|---|---|
| **SEV-1 (Catastrófico)** | Caída total de ingesta WebRTC o corrupción en Ledger de tokens. | **< 5 minutos** | Lead SRE + Chief Security Officer | Failover automático a nodo de respaldo o freeze transaccional inmediato. |
| **SEV-2 (Crítico)** | Fallo en pasarela de pagos, desconexión de OBS masiva o fallo de liveness. | **< 15 minutos** | Ingeniero DevOps + Backend Lead | Conmutación de pasarela a circuito abierto (graceful degradation) y reintentos. |
| **SEV-3 (Moderado)** | Latencia elevada en entrega de chat (> 150ms) o demoras en transcripción. | **< 1 hora** | Ingeniero Full Stack | Reinicio de workers secundarios y limpieza de caché en Redis. |
| **SEV-4 (Bajo)** | Errores cosméticos de frontend o solicitudes de soporte no urgentes. | **< 24 horas** | Soporte Técnico N1 / QA | Corrección en siguiente ciclo de despliegue canary. |

---

### 2. Procedimiento de Incorporación de Modelos (Model Onboarding SOP)

```mermaid
flowchart TD
    A["1. Solicitud y Registro"] --> B["2. Verificación Edad +18 (Ley 679)"]
    B --> C["3. Liveness Facial 1:1 Identity Shield"]
    C --> D["4. Carga y Cotejo Documental Cédula/Pasaporte"]
    D --> E["5. Firma de Consentimiento y Manifiesto USC 2257"]
    E --> F["6. Configuración de Perfil y Geobloqueo Regional"]
    F --> G["7. Prueba de Emisión WHIP / OBS Studio"]
    G --> H["8. Aprobación y Emisión de Stream Key HMAC"]
```

1. **Requisitos Excluyentes:** Cero emisiones autorizadas sin verificación de mayoría de edad (+18) aprobada y prueba de vivacidad (Liveness) con umbral $\ge 0.85$.
2. **Geobloqueo de Protección:** Configuración voluntaria obligatoria para modelos que deseen bloquear su ciudad/departamento de residencia en Colombia.
3. **Claves de Transmisión Seguras:** Emisión de stream keys firmadas con HMAC SHA-256 revocables en 1 clic desde el Creator Studio.

---

### 3. Procedimiento de Incorporación de Estudios (Studio Onboarding SOP)

1. **Registro Corporativo:** Validación de personería jurídica (RUT/NIT en Colombia, certificado de Cámara de Comercio vigente no mayor a 30 días).
2. **Validación del Representante Legal:** Verificación KYC y antecedentes del titular del estudio.
3. **Afiliación de Modelos sin Apropiación:**
   - La modelo conserva siempre el control de su cuenta personal y sus credenciales de acceso.
   - El estudio y la modelo suscriben digitalmente un acuerdo de split transparente (ej. 50% modelo, 30% estudio, 20% plataforma).
   - La desvinculación es voluntaria y no bloquea el derecho de la modelo a seguir transmitiendo como independiente.

---

### 4. Protocolo de Lanzamiento Gradual (Canary & Phased Rollout)

- **Fase 1 — Verificación Interna (Synthetic Beta):** Pruebas de estrés con streams generados por software y transacciones en sandbox con saldo ficticio.
- **Fase 2 — Staging Completo:** Acreditación de seguridad OWASP, validación de certificados TLS y pruebas de failover de base de datos.
- **Fase 3 — Beta Cerrada (Closed Beta):** 20 modelos verificadas, 5 estudios autorizados y 300 espectadores adultos colombianos bajo códigos de invitación.
- **Fase 4 — Lanzamiento Controlado (Canary 10% ➔ 50% ➔ 100%):** Enrutamiento progresivo del tráfico DNS Anycast con monitoreo en tiempo real de tasa de errores 5xx y latencia de streaming.
- **Plan de Rollback Automático:** Si la tasa de errores de conexión WebRTC supera el 2% o se detecta una discrepancia en el balance del Ledger, el tráfico regresa de inmediato a la versión previa estable.

---

### 5. Launch Blocker Engine — 10 Reglas de Detención Inmediata

El motor detiene automáticamente cualquier promoción a producción si se cumple cualquiera de las siguientes condiciones:
1. Discrepancia matemática en el Ledger contable mayor a `0.000000 TOKENS`.
2. Fallo en el validador de mayoría de edad o intentos de bypass detectados.
3. Ausencia de firma de consentimiento o manifiesto USC 2257 en modelos activas.
4. Activación de cobros fiduciarios reales sin contrato mercantil formal firmado (Regla 7).
5. Certificados SSL/TLS ausentes o con cifrado débil (< 256 bits).
6. Presencia de credenciales en texto plano en repositorios o variables de entorno inseguras.
7. Almacenamiento no cifrado de material multimedia privado (no AES-256-GCM).
8. Más de 0 fallos en las suites de pruebas automatizadas del monorepo.
9. Imposibilidad de restaurar un backup reciente de PostgreSQL en entorno aislado.
10. Falta de aprobación dual (Superadministrador + Oficial de Cumplimiento) en el Launch Approval Center.
