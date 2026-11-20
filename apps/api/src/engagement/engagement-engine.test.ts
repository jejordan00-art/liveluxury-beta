import test from 'node:test';
import assert from 'node:assert/strict';
import { LedgerEngine } from '../ledger/ledger-engine.ts';
import { EngagementEngine } from './engagement-engine.ts';

function setup() {
  const ledger = new LedgerEngine();
  ledger.creditFaucet({ userId: 'fan1', amount: 1000, idempotencyKey: 'f1' });
  ledger.creditFaucet({ userId: 'fan2', amount: 1000, idempotencyKey: 'f2' });
  return { ledger, eng: new EngagementEngine(ledger) };
}

test('menú: solo la dueña configura, valida precios y permite comprar ítems', () => {
  const { ledger, eng } = setup();
  assert.equal(eng.setTipMenu('r1', 'model1', [{ label: 'Saludo', price: 10 }, { label: 'Canción', price: 50 }]).ok, true);
  const intruso = eng.setTipMenu('r1', 'otra', [{ label: 'x', price: 1 }]);
  assert.equal(intruso.ok, false);
  assert.equal(eng.setTipMenu('r1', 'model1', [{ label: 'malo', price: -5 }]).ok, false);
  const buy = eng.buyMenuItem({ roomId: 'r1', senderId: 'fan1', senderName: 'Ana', itemId: 'item-2', idempotencyKey: 'b1' });
  assert.equal(buy.ok, true);
  assert.equal(ledger.getWalletBalance('fan1').availableCredits, 950);
  assert.equal(ledger.getWalletBalance('model1').availableCredits, 40); // 80% de 50
});

test('meta: progreso, cumplimiento una sola vez e idempotencia', () => {
  const { eng } = setup();
  eng.setTipMenu('r1', 'model1', []);
  eng.setGoal('r1', 'model1', 'Meta de la noche', 100);
  const a = eng.tip({ roomId: 'r1', senderId: 'fan1', senderName: 'Ana', amount: 60, idempotencyKey: 't1' });
  assert.equal(a.ok && a.data.goalJustReached, false);
  const repetida = eng.tip({ roomId: 'r1', senderId: 'fan1', senderName: 'Ana', amount: 60, idempotencyKey: 't1' });
  assert.equal(repetida.ok && repetida.data.goal?.progress, 60); // no suma doble
  const b = eng.tip({ roomId: 'r1', senderId: 'fan2', senderName: 'Beto', amount: 50, idempotencyKey: 't2' });
  assert.equal(b.ok && b.data.goalJustReached, true);
  const c = eng.tip({ roomId: 'r1', senderId: 'fan2', senderName: 'Beto', amount: 10, idempotencyKey: 't3' });
  assert.equal(c.ok && c.data.goalJustReached, false);
});

test('ranking: orden por total y anonimato', () => {
  const { eng } = setup();
  eng.setTipMenu('r1', 'model1', []);
  eng.tip({ roomId: 'r1', senderId: 'fan1', senderName: 'Ana', amount: 30, idempotencyKey: 'k1' });
  eng.tip({ roomId: 'r1', senderId: 'fan2', senderName: 'Beto', amount: 80, idempotencyKey: 'k2', anonymous: true });
  const lb = eng.getLeaderboard('r1');
  assert.deepEqual(lb.map(e => [e.rank, e.displayName, e.total]), [[1, 'Anónimo', 80], [2, 'Ana', 30]]);
});

test('saldo insuficiente y sala no configurada', () => {
  const { eng } = setup();
  eng.setTipMenu('r1', 'model1', []);
  const poor = eng.tip({ roomId: 'r1', senderId: 'nadie', senderName: 'X', amount: 5, idempotencyKey: 'z1' });
  assert.equal(poor.ok === false && poor.status, 402);
  const none = eng.tip({ roomId: 'zzz', senderId: 'fan1', senderName: 'Ana', amount: 5, idempotencyKey: 'z2' });
  assert.equal(none.ok === false && none.status, 404);
});

test('club de fans: membresía de 30 días, renovación suma y expira', () => {
  const { eng } = setup();
  const now = Date.UTC(2026, 10, 14);
  eng.setFanClub('model1', 200);
  assert.equal(eng.joinFanClub('fan1', 'model1', 'fc1', now).ok, true);
  assert.equal(eng.isFan('fan1', 'model1', now + 29 * 86400000), true);
  assert.equal(eng.isFan('fan1', 'model1', now + 31 * 86400000), false);
  eng.joinFanClub('fan1', 'model1', 'fc2', now + 10 * 86400000);
  assert.equal(eng.isFan('fan1', 'model1', now + 45 * 86400000), true);
});

test('pagos: próximo martes y elegibilidad mínima', () => {
  const { eng } = setup();
  const sabado = new Date(Date.UTC(2026, 10, 14));
  assert.equal(EngagementEngine.nextPayoutDate(sabado).toISOString(), '2026-11-17T00:00:00.000Z');
  assert.equal(eng.payoutPreview('model1', sabado).eligible, false);
});
