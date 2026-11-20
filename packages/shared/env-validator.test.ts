import test from 'node:test';
import assert from 'node:assert/strict';
import { validateEnvironment } from './env-validator.ts';

test('Fase 1.C - Integración de configuración y validaciones de seguridad de entorno', async (t) => {
  await t.test('Valida entorno válido de desarrollo con valores seguros', () => {
    const res = validateEnvironment({
      NODE_ENV: 'development',
      PORT: '3000',
      APP_SECRET: 'mi_clave_super_secreta_de_desarrollo_16caracteres',
      ENABLE_REAL_PAYMENTS: 'false',
      ENABLE_EXTERNAL_AI: 'false',
    });

    assert.equal(res.valid, true);
    assert.equal(res.config?.PORT, 3000);
    assert.equal(res.config?.ENABLE_REAL_PAYMENTS, false);
    assert.equal(res.config?.ENABLE_EXTERNAL_AI, false);
  });

  await t.test('Bloquea activación no autorizada de pagos reales (Regla 7 y 11)', () => {
    const res = validateEnvironment({
      APP_SECRET: 'mi_clave_super_secreta_de_desarrollo_16caracteres',
      ENABLE_REAL_PAYMENTS: 'true',
    });

    assert.equal(res.valid, false);
    assert.ok(res.errors.some((e) => e.includes('ENABLE_REAL_PAYMENTS')));
  });

  await t.test('Bloquea activación no autorizada de IA externa antes de Fase 18', () => {
    const res = validateEnvironment({
      APP_SECRET: 'mi_clave_super_secreta_de_desarrollo_16caracteres',
      ENABLE_EXTERNAL_AI: 'true',
    });

    assert.equal(res.valid, false);
    assert.ok(res.errors.some((e) => e.includes('ENABLE_EXTERNAL_AI')));
  });

  await t.test('Rechaza APP_SECRET corto o ausente por debilidad criptográfica', () => {
    const res1 = validateEnvironment({});
    assert.equal(res1.valid, false);
    assert.ok(res1.errors.some((e) => e.includes('APP_SECRET es obligatorio')));

    const res2 = validateEnvironment({ APP_SECRET: 'corta' });
    assert.equal(res2.valid, false);
    assert.ok(res2.errors.some((e) => e.includes('al menos 16 caracteres')));
  });

  await t.test('Exige DATABASE_URL y REDIS_URL en producción', () => {
    const res = validateEnvironment({
      NODE_ENV: 'production',
      APP_SECRET: 'clave_larga_produccion_123456789',
    });

    assert.equal(res.valid, false);
    assert.ok(res.errors.some((e) => e.includes('DATABASE_URL')));
    assert.ok(res.errors.some((e) => e.includes('REDIS_URL')));
  });
});
