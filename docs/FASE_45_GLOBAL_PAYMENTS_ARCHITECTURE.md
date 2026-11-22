# FASE 45 — GLOBAL PAYMENTS ARCHITECTURE 26.0
## ARQUITECTURA FINANCIERA GLOBAL, REGISTRO DE PASARELAS Y MODELO DE FLUJO DE FONDOS (MoR)

### 1. Visión y Misión Arquitectónica
El módulo **Global Payments & Creator Payout Infrastructure 26.0** proporciona la infraestructura financiera empresarial necesaria para procesar cobros autorizados de espectadores adultos y liquidar las ganancias devengadas por modelos y estudios verificados.

```
+----------------------------------------------------------------------------------------------------+
|                         GLOBAL PAYMENTS COMMAND CENTER (Fase 45)                                    |
|                                                                                                    |
|  [Espectador Adulto]            [Plataforma LiveLuxury]             [Modelos y Estudios Verificados]|
|        |                                  |                                       |                |
|        | 1. Compra Tokens/VIP             | 3. Registro Doble Partida             |                |
|        v                                  v                                       |                |
|  [Checkout Tokenizado] ---------> [Ledger Inmutable]                              |                |
|        | (Sandbox / Pasarela)             |                                       |                |
|        v                                  | 4. Deducción y Ganancia Devengada     |                |
|  [Payment Webhook Gateway]                +-------------------------------------> [Creator Wallet] |
|        | (Firma HMAC + Anti-Replay)                                               |                |
|        v                                                                          | 5. Solicitud   |
|  [Orquestador de Pasarelas]                                                       v    de Retiro   |
|   - CCBill / Segpay / Wompi                                               [Payout Approval Center] |
|   - Paxum / Cosmopayment                                                  (4-Eyes + Cooling-Off)   |
|        |                                                                          |                |
|        v                                                                          v                |
|  [Conciliación Automatizada] <----------------------------------------- [Desembolso Verificado]   |
+----------------------------------------------------------------------------------------------------+
```

### 2. Registro de Compatibilidad de Proveedores Financieros
La plataforma prohíbe taxativamente activar pasarelas genéricas que restrinjan o prohíban contenido para adultos (como PayPal, Stripe estándar o MercadoPago) para transacciones de webcam, evitando congelamientos de fondos y suspensiones contractuales.

| Proveedor | Especialidad | Países Soportados | Adult Friendly | Monedas | Estado Comercial | Requisitos Técnicos |
|---|---|---|---|---|---|---|
| **CCBill** | Cobro Tarjetas / ACH | US, CA, EU, LatAm | Sí (Especialista) | USD, EUR, GBP | `SANDBOX_DISPONIBLE` | Dynamic Pricing, Webhooks HMAC, FlexForms |
| **Segpay** | Cobro Tarjetas Internacional | US, UK, EU, Global | Sí (Especialista) | USD, EUR, GBP | `SANDBOX_DISPONIBLE` | Tokenized Checkout, Postback v2 |
| **Epoch** | Cobro Tarjetas / Sepa | Global | Sí (Especialista) | Multi-divisa | `EN_EVALUACION` | Digest SHA-256, Hosted Pay |
| **Wompi (Bancolombia)** | Cobro Tarjeta / PSE (Colombia) | Colombia | Exige Aprobación Especial | COP | `REQUIERE_CONTACTO_COMERCIAL` | Firma Integrity SHA-256, Enlace de Pagos |
| **Paxum** | Dispersión / Retiros Creadores | Global (180+ países) | Sí (Especialista Adulto) | USD, EUR | `SANDBOX_DISPONIBLE` | P2P API, Mass Payouts, Tarjeta Débito |
| **Cosmopayment** | Dispersión / Tarjetas Creadores | Global, Colombia | Sí (Especialista Adulto) | USD, EUR, COP | `EN_EVALUACION` | Direct SEPA/ACH, Tarjetas Prepago |
| **Transferencia ACH Bancolombia / Davivienda** | Pago Local Colombia | Colombia | Vía Convenio Empresa | COP | `REQUIERE_CONTACTO_COMERCIAL` | Formato PAB / ACH Quincenal |

### 3. Modelo Merchant of Record (MoR) y Flujo de Fondos
1. **Comercio de Registro (MoR)**: La entidad legal operadora de LiveLuxury es la vendedora oficial de los bienes y servicios digitales (Tokens virtuales, suscripciones a salas VIP, desbloqueos PPV) frente al espectador.
2. **Facturación y Tributación**: La plataforma emite el comprobante digital al espectador, asumiendo las obligaciones de impuestos indirectos y tasas de procesamiento del procesador.
3. **Contrato de Servicios con Creadoras**: Las modelos y estudios actúan como contratistas independientes autorizados. Las ganancias devengadas se calculan contractualmente (ej. 80% creadora / 20% plataforma) y se acreditan en su balance contable interno.
4. **No Captación Ilegal**: La billetera virtual de creadora representa exclusivamente un pasivo contractual por servicios prestados devengados, y no constituye depósito bancario ni dinero electrónico a la vista transferible entre usuarios no creadores.

### 4. Puertas de Activación (Provider Activation Gates)
Ningún proveedor de pagos o dispersión puede pasar de `SANDBOX_DISPONIBLE` a `PRODUCCION_LISTA` sin cumplir con la lista de 17 requisitos innegociables:
1. Cuenta comercial KYB corporativa aprobada con código MCC de alto riesgo adecuado (MCC 7273 / 5967).
2. Contrato formal firmado y tarifas acordadas sin cláusulas ocultas.
3. Certificado de cumplimiento PCI DSS Nivel 1 o certificación SAQ-A / SAQ-A-EP para checkouts tokenizados.
4. Webhooks cifrados con HMAC-SHA256, anti-replay (< 300s) y deduplicación en base de datos.
5. Conciliación automática probada con cero discrepancias entre ledger interno y extractos del procesador.
6. Aprobación expresa de la dirección legal y financiera de la plataforma.
