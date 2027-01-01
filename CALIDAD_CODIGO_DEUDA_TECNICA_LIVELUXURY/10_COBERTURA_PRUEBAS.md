# 10. Cobertura y Calidad de Pruebas

- **Volumen de pruebas:** `235` archivos `.test.ts` en `src/`, `apps/` y `packages/` (`1882` casos en `157` suites) + `5` pruebas en `apps/ai-service/tests/test_api.py`.
- **Cobertura medida histórica (`D300`):** `88.37%` en líneas de Auth/Ledger/DB (`34/34`); no se ejecutó una nueva corrida de cobertura `--experimental-test-coverage` en esta fase para ahorrar tiempo/tokens sin alterar código fuente.
- **Brecha:** Los módulos con pruebas dependientes de infraestructura externa (Cloud SQL, Redis, LiveKit, Sumsub/CCBill reales) solo están cubiertos mediante adaptadores/sandbox.
