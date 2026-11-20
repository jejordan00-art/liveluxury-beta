import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateBalanceState, evaluatePrivateDisclosure } from './contracts.ts';

test('Fase 3.A - Contratos y lógica de componentes del sistema de diseño', async (t) => {
  await t.test('BalanceChip detecta saldo bajo y genera alerta accesible adecuada', () => {
    const lowState = evaluateBalanceState(45, 60);
    assert.equal(lowState.isLowBalance, true);
    assert.equal(lowState.statusClass, 'balance-warning');
    assert.match(lowState.accessibleAnnouncement, /Saldo bajo: 45 créditos restantes/);

    const normalState = evaluateBalanceState(150, 60);
    assert.equal(normalState.isLowBalance, false);
    assert.equal(normalState.statusClass, 'balance-normal');
    assert.match(normalState.accessibleAnnouncement, /Saldo disponible: 150 créditos/);
  });

  await t.test('PriceDisclosure calcula minutos exactos y bloquea si no alcanza para 1 minuto', () => {
    const affordable = evaluatePrivateDisclosure(80, 200);
    assert.equal(affordable.canAfford, true);
    assert.equal(affordable.minutesAvailable, 2);
    assert.match(affordable.disclosureText, /permite hasta 2 minuto\(s\)/);

    const unaffordable = evaluatePrivateDisclosure(80, 50);
    assert.equal(unaffordable.canAfford, false);
    assert.equal(unaffordable.minutesAvailable, 0);
  });
});
