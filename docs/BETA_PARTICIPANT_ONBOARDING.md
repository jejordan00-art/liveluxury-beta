# BETA PARTICIPANT ONBOARDING — FASE 48
## CONTROLLED BETA LAUNCH & REAL USER VALIDATION 29.0
### PROTOCOLO DE INCORPORACIÓN, VERIFICACIÓN DE IDENTIDAD Y CONDICIONES DE PILOTO

---

### 1. CONDICIONES GENERALES DE PARTICIPACIÓN

1. **Mayoría de Edad Absoluta (18+):** Requisito ineludible bajo estándar USC § 2257 y legislación nacional (Leyes 679/2001 y 1336/2009). Cero tolerancia a cuentas no verificadas.
2. **Acceso Exclusivo por Invitación:** Todo participante debe canjear un código alfanumérico único antes de acceder a la plataforma.
3. **Acuerdo de Confidencialidad y Pruebas Piloto (NDA):** Aceptación explícita de reporte de fallos, tolerancia a reinicios programados y prohibición de divulgación pública durante la fase beta privada.
4. **Economía de Tokens Sandbox:** Se reconoce y acepta que todos los tokens recibidos o transferidos carecen de valor monetario en el mundo real durante la fase beta.

---

### 2. FLUJO DE ONBOARDING POR ROL

#### A. Creadoras y Modelos (Cohorte B - Máximo 15 participantes)
1. **Recepción de Invitación:** Envío de token de invitación único con rol `creator`.
2. **Registro y Contraseña Segura:** Creación de credenciales con hash scrypt de alta entropía.
3. **Verificación de Identidad Biométrica (KYC):** Carga de documento oficial de identidad (anverso y reverso) y prueba de vida (liveness score >= 0.85). Almacenamiento seguro mediante hash HMAC irrevertible.
4. **Configuración de Creator Studio:** Prueba guiada de cámara (1080p60 WebRTC), configuración de tip menu, tarifas para privados y prueba del botón de pánico (`Alt+X`).
5. **Asignación de Faucet Inicial:** Carga de 2,500 tokens de prueba para verificar transacciones y retiros simulados.

#### B. Espectadores Piloto (Cohorte C - Máximo 100 participantes)
1. **Recepción de Invitación:** Token de acceso con rol `viewer`.
2. **Validación de Mayoría de Edad (Age Gate):** Declaración jurada de mayoría de edad y verificación geográfica.
3. **Recarga de Bienvenida:** Faucet automático de 1,250 tokens de prueba vinculados a la tasa de $0.05 USD (equivalente a $62.50 USD en sandbox).
4. **Guía de Pruebas:** Tareas asignadas: envío de propinas públicas, interacción en chat, entrada a shows privados y evaluación de latencia de video.

#### C. Estudios Autorizados (Cohorte D - Máximo 5 estudios)
1. **Validación Corporativa (KYB):** Verificación de personería jurídica, NIT/RUT y certificación de representación legal.
2. **Acreditación de Modelos:** Vinculación controlada de hasta 3 creadoras por estudio mediante contratos de porcentaje acordados (Split Agreement).
3. **Monitores de Soporte:** Habilitación de cuentas con rol `monitor` (soporte técnico sin acceso a finanzas ni contraseñas de modelos).
