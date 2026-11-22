# FASE 44: GESTIÓN DE CASOS, INVESTIGACIÓN FORENSE Y CENTRO DE APELACIONES

### 1. Ciclo de Vida de Casos Antifraude y Estados Operativos
Ningún usuario es penalizado arbitrariamente. Los incidentes se investigan bajo un ciclo formal y auditable:

```mermaid
flowchart TD
    A["Alerta de Riesgo (Score >= 60)"] --> B["Triaje Automático & Recopilación de Evidencias"]
    B --> C["Apertura de Caso de Investigación"]
    C --> D["Análisis Asistido por AI Fraud Investigator"]
    D --> E["Revisión y Dictamen por Investigador Humano"]
    E --> F{"Dictamen Final"}
    F -- "Falso Positivo / Error Técnico" --> G["Restauración Completa + Calibración de Regla"]
    F -- "Riesgo Mitigado" --> H["Verificación Ligera Aprobada y Cierre"]
    F -- "Fraude Confirmado" --> I["Acción Proporcional Aprobada + Notificación"]
    I --> J["Derecho a Impugnación en Centro de Apelaciones"]
```

---

### 2. Acciones Proporcionales de Riesgo (Niveles 1 a 5)
En lugar de bloqueos totales indiscriminados, las medidas se aplican a nivel quirúrgico:
- **Nivel 1 (Informativo)**: Registro en telemetría y monitoreo pasivo de la sesión.
- **Nivel 2 (Bajo)**: Notificación al usuario y solicitud de confirmación vía correo.
- **Nivel 3 (Medio)**: Desafío de reautenticación (MFA / contraseña actual) para la acción solicitada.
- **Nivel 4 (Alto)**: Retención preventiva de la transacción específica (ej: congelar retiro sospechoso sin bloquear el chat ni la transmisión de la modelo).
- **Nivel 5 (Crítico)**: Escalamiento directo a administradores humanos para dictamen de suspensión con soporte legal.

---

### 3. Centro de Apelaciones y Transparencia
- Los usuarios afectados por una medida preventiva reciben un aviso claro con el identificador del caso (`caseId`), el motivo general y las opciones para aportar evidencias (extracto bancario, prueba de titularidad).
- El sistema cuenta con un SLA de respuesta a apelaciones de máximo **48 horas hábiles**, garantizando que ningún falso positivo perjudique la actividad económica legítima de las modelos o espectadores.
