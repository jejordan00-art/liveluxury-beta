# AI Agent Permission Sandbox & Governance 32.0

## 5 Niveles de Permisos
1. **Tier 1 (OBSERVATION):** Solo lectura de código fuente, logs y grafo de dependencias. Sin impacto externo.
2. **Tier 2 (PROPOSAL):** Generación de análisis, planes de refactorización y diagnósticos explicables.
3. **Tier 3 (ISOLATED_DEV):** Creación de ramas secundarias de mantenimiento y escritura de parches en sandbox.
4. **Tier 4 (TEST_RUNNER):** Ejecución de suites de prueba Node.js y Python en entornos restringidos.
5. **Tier 5 (SENSITIVE_ACTIONS):** Modificaciones de saldo en Ledger, esquemas de bases de datos o merges a producción. **Supervisión humana (HITL) obligatoria e inviolable.**
