import test from 'node:test';
import assert from 'node:assert/strict';
import { renderCreatorDashboard } from './dashboard-view.ts';
import type { CreatorDashboardStats } from './types.ts';

test('Fase 6.B - Flujo vertical de renderizado del panel de creadora', async (t) => {
  const verifiedStats: CreatorDashboardStats = {
    totalNetEarnings: 12400,
    privateMinutesTotal: 180,
    publicTipsTotal: 3500,
    followersTotal: 4500,
    currentPrivateRate: 60,
    kycStatus: 'APPROVED',
  };

  const pendingStats: CreatorDashboardStats = {
    totalNetEarnings: 0,
    privateMinutesTotal: 0,
    publicTipsTotal: 0,
    followersTotal: 12,
    currentPrivateRate: 60,
    kycStatus: 'UNDER_REVIEW',
  };

  await t.test('Creadora verificada visualiza KPIs, estado aprobado y acción al Studio habilitada', () => {
    const view = renderCreatorDashboard('Valeria R.', verifiedStats);

    assert.equal(view.creatorGreeting, 'Bienvenida, Valeria R.');
    assert.equal(view.kycBadge.variant, 'success');
    assert.equal(view.kycBadge.canBroadcast, true);
    assert.equal(view.studioAction.isEnabled, true);
    assert.equal(view.studioAction.disabledReason, undefined);
    assert.equal(view.kpiCards.length, 4);
    assert.match(view.kpiCards[0].value, /12[\.,]400 créditos TEST/);
    assert.match(view.rateConfiguration.splitDisplayText, /recibes 48 \(80%\)/);
  });

  await t.test('Creadora pendiente de KYC tiene bloqueado el acceso a transmitir con mensaje explicativo', () => {
    const view = renderCreatorDashboard('Camila Novata', pendingStats);

    assert.equal(view.kycBadge.variant, 'warning');
    assert.equal(view.kycBadge.canBroadcast, false);
    assert.equal(view.studioAction.isEnabled, false);
    assert.match(view.studioAction.disabledReason || '', /documentación KYC está en revisión/);
  });
});
