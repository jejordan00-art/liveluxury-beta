# Fase 35 — Inteligencia Financiera, Clasificador de Gastos y Presupuestos

### 1. AI Expense Classifier y Detección de Inconsistencias

El agente **AI Expense Classifier** asiste en la categorización y depuración contable:

#### A. Reglas de Clasificación Automática
- Palabras clave como *"Sony", "Logitech", "Elgato", "Cámara"* se asignan a la categoría `EQUIPAMIENTO_VIDEO`.
- Palabras clave como *"Claro", "Tigo", "Fibra", "IP Pública"* se asignan a `CONECTIVIDAD_INTERNET`.
- Palabras clave como *"Shure", "Rode", "Filtro Antipop", "Brazo"* se asignan a `EQUIPAMIENTO_AUDIO`.
- Palabras clave como *"Softbox", "Neewer", "Aputure", "Luz"* se asignan a `ILUMINACION_ESTUDIO`.

#### B. Prevención de Gastos Duplicados y Errores
- Compara proveedor, fecha y monto total con registros existentes de los últimos 30 días.
- Si detecta coincidencia exacta de monto y número de factura, marca el registro con la alerta `POSIBLE_GASTO_DUPLICADO`.
- Ningún gasto es modificado ni eliminado de forma autónoma por la IA; toda sugerencia requiere confirmación humana.

---

### 2. Planificador Presupuestario Inteligente (Smart Budget Planner)
Permite configurar presupuestos mensuales por categoría:
- **Cálculo de Desviación (Variance)**:
  `Desviación (%) = ((Gasto Real - Gasto Presupuestado) / Gasto Presupuestado) * 100`
- Alertas proactivas:
  - 🟡 *Alerta Amarilla*: Gasto real alcanza el 80% del presupuesto asignado.
  - 🔴 *Alerta Roja*: Gasto real supera el 100% del presupuesto asignado.

---

### 3. Estimador de Flujo de Caja (Cash Flow Forecasting)
Genera 3 proyecciones para los siguientes 90 días:
1. **Escenario Conservador**: Considera únicamente ingresos devengados confirmados y gastos fijos obligatorios.
2. **Escenario Base**: Proyecta tendencia histórica de streaming de los últimos 3 meses con estacionalidad moderada.
3. **Escenario Optimista**: Incluye eventos programados de alta afluencia y crecimiento de suscriptores al ritmo del mes anterior.

---

### 4. AI Business Copilot: Guardrails Estrictos
- Solo responde sobre datos autorizados correspondientes a la sesión activa (modelo o estudio).
- No ejecuta transferencias de dinero, no anula contratos firmados ni promete rentabilidades garantizadas.
- Cita explícitamente las transacciones o contratos que sustentan cada cifra proporcionada.
