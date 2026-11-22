# FASE 45 — CREATOR PAYOUTS & COMPLIANCE INFRASTRUCTURE
## SISTEMA DE DISPERSIÓN A MODELOS, BILLETERAS, REGLAS 4-EYES, ELEGIBILIDAD Y CONFORMIDAD AML/KYC

### 1. Sistema de Ganancias y Billetera de Creadora
La `Creator Wallet` expone de forma nítida la descomposición de fondos:
- **Ingresos Brutos Devengados**: Total de propinas, minutos privados, shows por clave y suscripciones generadas.
- **Deducciones Contractuales**: Comisión acordada de plataforma (ej. 20%), comisión de agencia (si existe contrato de representación vinculado en Fase 37) y retenciones legales aplicables.
- **Ganancias Netas Acumuladas**: Saldo acreditado en el Ledger interno disponible para retiro.
- **Fondos en Período de Retención Preventiva**: Ganancias recientes sujetas a ventana de seguridad contra contracargos o investigaciones de riesgo.
- **Fondos Efectivamente Retirados**: Historial inmutable de dispersiones completadas.

### 2. Aprobación Colegiada de Retiros Sensibles (4-Eyes Principle)
Para mitigar riesgos de fraude interno y secuestro de cuentas (ATO):
1. **Retiros Estándar (< $1,000 USD)**: Aprobación por un supervisor financiero humano (`FINANCIAL_OPERATOR`) tras verificar estado KYC biométrico aprobado y ausencia de enfriamiento (cooling-off).
2. **Retiros de Alto Valor (>= $1,000 USD)**: Requieren aprobación mandatoria por **dos funcionarios humanos independientes** (`4-Eyes Rule`: Operador + Administrador General) mediante reautenticación MFA.
3. **Agentes de IA**: El `AI Financial Operations Copilot` tiene **terminantemente prohibido** aprobar o ejecutar transferencias de dinero de forma autónoma. Solo emite análisis de elegibilidad y advertencias de discrepancia.

### 3. Matriz de Retiros para Colombia e Internacional
- **Colombia (Mercado Principal)**:
  * Bancolombia / Davivienda / Banco de Bogotá vía transferencia interbancaria local ACH o cuentas empresariales de dispersión.
  * Moneda base de cálculo: USD en Ledger, convertida a COP utilizando la Tasa Representativa del Mercado (TRM) oficial vigente sin cargos ocultos abusivos.
  * Verificación rigurosa de cédula colombiana y titularidad idéntica en la cuenta bancaria de destino (prohibición de retiros a cuentas de terceros no autorizados).
- **Internacional (Modelos Globales)**:
  * Paxum / Cosmopayment con código IBAN / SWIFT directo o carga en tarjeta prepago Mastercard/Visa corporativa.
  * Verificación de listas de sanciones internacionales (OFAC, ONU, GAFI).
  * Monedas admitidas: USD y EUR.

### 4. Flujo de Estados de una Solicitud de Retiro
```
[ SOLICITADO ] (Creadora solicita retiro en su panel)
      |
      v
[ VALIDANDO_ELEGIBILIDAD ] (KYC verificado + Cooling-off 24h cumplido + Saldo suficiente)
      |
      v
[ PENDIENTE_APROBACION_HUMANA ] (Revisión de operador; 4-Eyes si >= $1,000 USD)
      |
      v
[ ENVIADO_A_PROVEEDOR ] (Transmisión API a Paxum / ACH / Pasarela de dispersión)
      |
      v
[ EN_PROCESO_BANCARIO ] (Procesamiento en red interbancaria)
      |
      +------> [ PAGADO_Y_CONFIRMADO ] (Conciliación automática con débito de Ledger)
      |
      +------> [ RECHAZADO / DEVUELTO ] (Fondos re-acreditados en billetera interna con aviso formal)
```
