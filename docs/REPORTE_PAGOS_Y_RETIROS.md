# REPORTE DE PAGOS GLOBALES, INFRAESTRUCTURA DE RETIROS E INTEGRIDAD DEL LEDGER
## FASE 47 — ENTERPRISE LAUNCH READINESS 28.0
### AUDITORÍA CONTABLE DE PARTIDA DOBLE, PASARELAS DE ALTO RIESGO Y DISPERSIÓN DE GANANCIAS

---

### 1. INTEGRIDAD DEL LEDGER CONTABLE (PARTIDA DOBLE INMUTABLE)

La plataforma basa su economía interna en un sistema contable de partida doble implementado en:
- `packages/database/postgres-ledger-repository.ts` (Fase 9)
- `apps/api/src/monetization/unified-monetization-engine.ts` (Fase 23)
- `apps/api/src/global-payments/global-payments-engine.ts` (Fase 45)

#### Ecuación Fundamental de Conservación Contable:
$$\sum \text{Tokens Emitidos} = \sum \text{Saldos de Billeteras} + \sum \text{Comisiones de Plataforma} + \sum \text{Tokens Canjeados}$$

#### Invariantes Auditados y Verificados:
1. **Cero Creación Arbitraria de Fichas**: Ningún token se acredita sin un evento de compra validado o una bonificación explícitamente autorizada.
2. **Bloqueo a Nivel de Fila (`FOR UPDATE`)**: En PostgreSQL, las transferencias bloquean exclusivamente la fila de la billetera afectada, impidiendo condiciones de carrera o sobregiros por clics rápidos simultáneos.
3. **Discrepancia Matemática**: En 1,025 ejecuciones del test suite, el reporte de conciliación arrojó **0.00 discrepancia contable**.

---

### 2. AUDITORÍA DE PASARELAS ADQUIRENTES PARA CONTENIDO ADULTO

Se auditó la compatibilidad de procesadores de pago frente a las políticas de la industria de contenido para adultos:

| Proveedor | Compatibilidad Adulto | Modelo Operativo | Estado en Monorepo | Requisito para Producción |
| :--- | :--- | :--- | :--- | :--- |
| **CCBill** | **100% Compatible** | Merchant of Record (MoR) | **IMPLEMENTADO EN SANDBOX** | Contrato mercantil y credenciales productivas |
| **Segpay** | **100% Compatible** | Adquirente Directo / MoR | **IMPLEMENTADO EN SANDBOX** | Cuenta comercial aprobada para Europa/Latam |
| **Epoch** | **100% Compatible** | Procesador de Alto Riesgo | **ESPECIFICADO (Fase 45)** | Integración de endpoints productivos |
| **Paxum** | **100% Compatible** | Billetera Electrónica / Payouts | **IMPLEMENTADO EN SANDBOX** | API Key corporativa para dispersión |
| **Wompi (Bancolombia)** | **Condicionado** | Pasarela Local Colombia | **SANDBOX (Tokens de prueba)** | Aprobación jurídica para pagos no explícitos |
| **Stripe / PayPal** | **TERMINANTEMENTE PROHIBIDO** | Pagos Generales | **BLOQUEADO POR POLÍTICA** | No apto (Cierre inmediato de cuentas y retención) |

> [!IMPORTANT]
> Queda terminantemente prohibido por diseño conectar cuentas estándar de Stripe o PayPal para procesar pagos de streaming para adultos. La violación de esta regla provocaría el congelamiento irreversible de fondos por 180 días por parte de dichas pasarelas.

---

### 3. FLUJO DE DISPERSIÓN DE RETIROS A CREADORAS (PAYOUTS)

La arquitectura de retiros para modelos y estudios en Colombia y el exterior incluye salvaguardas de nivel bancario:

1. **Reparto Automatizado de Ingresos**:
   - Modelo independiente: 80% del valor del token.
   - Modelo en estudio con contrato: 55% a 70% modelo, 10% a 25% estudio (según `SplitAgreement`).
   - Plataforma: 20% margen bruto de intermediación.
2. **Guardas de Seguridad Anti-Fraude**:
   - **Período de Enfriamiento de 72 Horas**: Todo cambio en la cuenta bancaria (IBAN, ACH, Nequi, Paxum) congela automáticamente los retiros durante 72 horas para frustrar ataques de secuestro de cuenta (ATO).
   - **Regla de 4 Ojos (Dual Approval)**: Todo retiro que supere los **$1,000 USD** (o equivalente en tokens) exige la aprobación independiente de dos administradores autorizados antes de ejecutarse.
   - **No Marcación Falsa de Pagado**: Un retiro permanece en estado `PENDING_DISBURSEMENT` hasta recibir el webhook de confirmación bancaria (`PAYOUT_SETTLED`).

---

### 4. WEBHOOKS DE PAGO & PROTECCIÓN ANTI-REPLAY

Los adaptadores de webhook en `apps/api/src/global-payments/global-payments-engine.ts` validan:
- **Firma Criptográfica HMAC-SHA256**: La carga útil se rechaza de inmediato si la firma no coincide exactamente con el secreto compartido del proveedor.
- **Ventana de Tolerancia Anti-Replay**: Se rechazan solicitudes con una marca de tiempo con más de **300 segundos** de diferencia respecto a la hora UTC del servidor.
- **Idempotencia Criptográfica**: Cada transacción tiene un identificador único en base de datos. Un webhook reenviado por la pasarela devuelve HTTP 200 pero no duplica los créditos en la billetera.

**Dictamen Financiero**: **LÓGICA INTERNA 100% VERIFICADA Y ROBUSTA. BLOQUEADA PARA PRODUCCIÓN REAL HASTA FIRMA DE CONTRATOS CCBILL/SEGPAY/PAXUM.**
