# Fase 35 — Gobernanza de Contratos, Firmas Digitales y ERP de Estudios

### 1. Gestión Contractual y Acuerdos de Participación (Model-Studio Splits)

La Business Suite formaliza las relaciones entre creadores, estudios y proveedores mediante contratos estructurados:

| Tipo de Contrato | Partes Involucradas | Cláusulas Críticas | Mecanismo de Firma |
| :--- | :--- | :--- | :--- |
| **SplitAgreement B2B** | Estudio y Modelo | Porcentaje de reparto (ej. 75/25), turnos, sede, uso de hardware. | Firma digital simple con sellado de tiempo y hash SHA-256. |
| **Prestación de Servicios**| Modelo y Plataforma | Términos de creador independiente, protección de identidad, 18+. | Aceptación electrónica con trazabilidad IP y sesión activa. |
| **Acuerdo de Proveedores** | Estudio y Proveedor | Suministro de internet simétrico, mantenimiento de cámaras/PC. | Registro de contrato con comprobante adjunto y vigencia. |
| **Acta de Liquidación** | Estudio y Modelo | Detalle de tokens, TRM aplicada, retención en la fuente DIAN. | Firma bimestral/quincenal obligatoria para desembolso. |

---

### 2. Protocolo de Firma Electrónica Segura (Sandbox)
- Cada documento emitido genera un resumen criptográfico mediante `SHA-256(content + participantIds + timestamp)`.
- El proceso de firma no permite manipulación retroactiva ni sustitución de documentos originales.
- En caso de controversia, el registro de auditoría (`auditTrail`) contiene el historial inmutable de visualización, aceptación y descarga.

---

### 3. Cuentas por Pagar (AP) y Cuentas por Cobrar (AR)
- **Cuentas por Pagar (AP)**:
  - Registro de facturas de proveedores técnicos (alquiler de sede, servicio de fibra óptica simétrica, licencias de software).
  - Estados del ciclo de vida: `PENDIENTE`, `PROGRAMADO`, `PAGADO`, `VENCIDO`, `DISPUTADO`.
  - Aprobación dual obligatoria para pagos que superen el umbral configurado por el estudio.
- **Cuentas por Cobrar (AR)**:
  - Registro de saldos devengados por transmisiones pendientes de liquidación quincenal.
  - Distinción transparente entre saldo confirmado por el procesador y saldo estimado sujeto a conciliación.
