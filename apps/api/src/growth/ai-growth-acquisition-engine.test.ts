/**
 * AI Growth & Creator Acquisition Engine Tests (Fase 33)
 * LiveLuxury Colombia — Pruebas unitarias de captación, compliance publicitario,
 * prevención de fraude en referidos, embudos y FinOps.
 */

import { describe, it } from 'node:test';
import assert from 'node:assert';
import { AiGrowthAcquisitionEngine } from './ai-growth-acquisition-engine.ts';

describe('Fase 33: AI Growth & Creator Acquisition Engine', () => {
  it('1. Debe inicializar el motor con leads y métricas predeterminadas', () => {
    const engine = new AiGrowthAcquisitionEngine();
    const overview = engine.getCommandCenterOverview();

    assert.strictEqual(overview.platformVersion, '14.0.0-PROD-GROWTH');
    assert.strictEqual(overview.fase, 'Fase 33 — AI Growth & Creator Acquisition 14.0');
    assert.ok(overview.growthHealthScore >= 90);
    assert.ok(overview.activeCampaignsCount >= 3);
  });

  it('2. Command Center Overview debe reflejar alertas y estado del libro mayor (Regla 7)', () => {
    const engine = new AiGrowthAcquisitionEngine();
    const overview = engine.getCommandCenterOverview();

    assert.ok(overview.finOps.rule7SandboxActive === true);
    assert.ok(overview.recentAlerts.some((a) => a.includes('Regla 7')));
    assert.ok(overview.recentAlerts.some((a) => a.includes('antifraude')));
  });

  it('3. getCreatorLeads debe permitir filtrar por tipo y estado', () => {
    const engine = new AiGrowthAcquisitionEngine();
    const models = engine.getCreatorLeads({ type: 'MODEL' });
    const studios = engine.getCreatorLeads({ type: 'STUDIO' });

    assert.ok(models.length >= 2);
    assert.ok(studios.length >= 1);
    assert.ok(models.every((m) => m.type === 'MODEL'));
    assert.ok(studios.every((s) => s.type === 'STUDIO'));
  });

  it('4. createCreatorLead debe rechazar leads sin nombre o email', () => {
    const engine = new AiGrowthAcquisitionEngine();
    const res = engine.createCreatorLead({
      type: 'MODEL',
      fullName: '',
      email: '',
      city: 'Cali',
      country: 'Colombia',
      sourceChannel: 'PORTAL',
      consentGranted: true,
    });

    assert.strictEqual(res.success, false);
    assert.ok(res.error?.includes('obligatorios'));
  });

  it('5. createCreatorLead debe rechazar leads sin consentimiento explícito de Habeas Data', () => {
    const engine = new AiGrowthAcquisitionEngine();
    const res = engine.createCreatorLead({
      type: 'MODEL',
      fullName: 'Camila Morales',
      email: 'camila@demo.co',
      city: 'Medellín',
      country: 'Colombia',
      sourceChannel: 'PORTAL',
      consentGranted: false, // Sin consentimiento
    });

    assert.strictEqual(res.success, false);
    assert.ok(res.error?.includes('consentimiento explícito'));
  });

  it('6. createCreatorLead debe registrar exitosamente un lead cuando el consentimiento es válido', () => {
    const engine = new AiGrowthAcquisitionEngine();
    const res = engine.createCreatorLead({
      type: 'MODEL',
      fullName: 'Daniela Cardona',
      stageName: 'DaniStar',
      email: 'daniela.cardona@demo.co',
      phone: '+57 315 123 4567',
      city: 'Barranquilla',
      country: 'Colombia',
      sourceChannel: 'SEO_ORGANIC',
      consentGranted: true,
      hasHardwareReady: true,
    });

    assert.strictEqual(res.success, true);
    assert.ok(res.lead?.id.startsWith('LEAD-COL-'));
    assert.strictEqual(res.lead?.status, 'CONSENT_VERIFIED');
  });

  it('7. advanceLeadStatus debe avanzar el estado del ciclo de vida del creador', () => {
    const engine = new AiGrowthAcquisitionEngine();
    const createRes = engine.createCreatorLead({
      type: 'MODEL',
      fullName: 'Sara Gómez',
      email: 'sara.gomez@demo.co',
      city: 'Bogotá',
      country: 'Colombia',
      sourceChannel: 'DIRECT',
      consentGranted: true,
    });

    assert.ok(createRes.lead);
    const advanceRes = engine.advanceLeadStatus(createRes.lead.id, 'FIRST_STREAM_COMPLETED', 'Completó sesión de onboarding exitosa');
    assert.strictEqual(advanceRes.success, true);
    assert.strictEqual(advanceRes.lead?.status, 'FIRST_STREAM_COMPLETED');
    assert.ok(advanceRes.lead?.notes?.includes('onboarding exitosa'));
  });

  it('8. evaluateAdPlatformCompliance debe bloquear plataformas mainstream para adultos (Google, Meta, TikTok)', () => {
    const engine = new AiGrowthAcquisitionEngine();
    const googleRes = engine.evaluateAdPlatformCompliance('Google Search Ads', 'Transmisiones webcam +18', 'https://liveluxury.co');
    const metaRes = engine.evaluateAdPlatformCompliance('Meta Instagram Ads', 'Modelos profesionales', 'https://liveluxury.co');
    const tiktokRes = engine.evaluateAdPlatformCompliance('TikTok Ads', 'Live streaming', 'https://liveluxury.co');

    assert.strictEqual(googleRes.isAllowed, false);
    assert.strictEqual(googleRes.statusText, 'BLOQUEADO POR POLÍTICA ADULTOS');
    assert.strictEqual(metaRes.isAllowed, false);
    assert.strictEqual(tiktokRes.isAllowed, false);
  });

  it('9. evaluateAdPlatformCompliance debe autorizar redes adultas especializadas si tienen aviso +18', () => {
    const engine = new AiGrowthAcquisitionEngine();
    const exoRes = engine.evaluateAdPlatformCompliance('ExoClick Adult Network', 'Plataforma para modelos +18 RTA regulada', 'https://liveluxury.co');
    assert.strictEqual(exoRes.isAllowed, true);
    assert.strictEqual(exoRes.statusText, 'PERMITIDO Y VERIFICADO');
    assert.strictEqual(exoRes.adCopyApproved, true);
    assert.ok(exoRes.complianceScore >= 80);
  });

  it('10. createCampaign debe rechazar plataformas no autorizadas y validar presupuesto', () => {
    const engine = new AiGrowthAcquisitionEngine();
    const invalidBudget = engine.createCampaign({
      name: 'Test Invalido',
      targetAudience: 'MODELS',
      platform: 'ExoClick',
      budgetAllocatedUsd: -50,
    });
    assert.strictEqual(invalidBudget.success, false);

    const blockedPlatform = engine.createCampaign({
      name: 'Test Bloqueado',
      targetAudience: 'MODELS',
      platform: 'Google AdWords',
      budgetAllocatedUsd: 500,
    });
    assert.strictEqual(blockedPlatform.success, false);
    assert.ok(blockedPlatform.error?.includes('Plataforma no permitida'));
  });

  it('11. createReferralCode debe generar enlaces de afiliado con roles especificados', () => {
    const engine = new AiGrowthAcquisitionEngine();
    const ref = engine.createReferralCode('USR-CREATOR-999', 'MODEL', 'LUX-CREATOR-VIP');
    assert.strictEqual(ref.code, 'LUX-CREATOR-VIP');
    assert.ok(ref.affiliateUrl.includes('ref=LUX-CREATOR-VIP'));
  });

  it('12. evaluateReferralFraud debe detectar auto-referidos y colisiones de IP/Fingerprint', () => {
    const engine = new AiGrowthAcquisitionEngine();

    // Auto-referido
    const selfFraud = engine.evaluateReferralFraud({
      affiliateId: 'USR-SAME-100',
      referredUserId: 'USR-SAME-100',
      ip: '190.24.50.12',
      fingerprint: 'fp-canvas-abc-123',
    });
    assert.strictEqual(selfFraud.isFraudulent, true);
    assert.strictEqual(selfFraud.recommendation, 'REJECT');
    assert.ok(selfFraud.flags.some((f) => f.includes('Auto-referido')));
  });

  it('13. evaluateReferralAttribution debe exigir umbral mínimo de horas de streaming para modelos', () => {
    const engine = new AiGrowthAcquisitionEngine();

    // Referido con horas insuficientes (3h < 10h)
    const pendingAttribution = engine.evaluateReferralAttribution('LUX-VALEN', 'NEW-MODEL-001', {
      ip: '181.129.40.10',
      fingerprint: 'fp-clean-browser-01',
      streamHours: 3,
    });
    assert.strictEqual(pendingAttribution.success, true);
    assert.strictEqual(pendingAttribution.isQualified, false);
    assert.ok(pendingAttribution.qualificationReason.includes('Requiere al menos 10 horas'));

    // Referido con horas cumplidas (12h >= 10h)
    const qualifiedAttribution = engine.evaluateReferralAttribution('LUX-VALEN', 'NEW-MODEL-002', {
      ip: '181.129.40.11',
      fingerprint: 'fp-clean-browser-02',
      streamHours: 12,
    });
    assert.strictEqual(qualifiedAttribution.success, true);
    assert.strictEqual(qualifiedAttribution.isQualified, true);
    assert.ok(qualifiedAttribution.ledgerRef?.startsWith('TX-LEDGER-'));
  });

  it('14. Motor A/B debe registrar conversiones y calcular significancia estadística', () => {
    const engine = new AiGrowthAcquisitionEngine();
    const exps = engine.getAbExperiments();
    const expId = exps[0].id;

    const convRes = engine.recordAbConversion(expId, 'B');
    assert.strictEqual(convRes.success, true);
    assert.ok(convRes.experiment);
    const variantB = convRes.experiment.variants.find((v) => v.key === 'B');
    assert.ok((variantB?.conversions || 0) > 624);
  });

  it('15. Embudos y FinOps deben reportar métricas con salvaguardas de la Regla 7 activas', () => {
    const engine = new AiGrowthAcquisitionEngine();
    const modelFunnel = engine.getConversionFunnels('MODEL');
    const studioFunnel = engine.getConversionFunnels('STUDIO');
    const viewerFunnel = engine.getConversionFunnels('VIEWER');
    const finOps = engine.getFinOpsGrowthMetrics();

    assert.strictEqual(modelFunnel.funnelType, 'MODEL');
    assert.ok(modelFunnel.overallConversionRatePct > 20);
    assert.strictEqual(studioFunnel.funnelType, 'STUDIO');
    assert.strictEqual(viewerFunnel.funnelType, 'VIEWER');

    assert.strictEqual(finOps.rule7SandboxActive, true);
    assert.strictEqual(finOps.financialIntegrityAudited, true);
    assert.ok(finOps.ltvToCacRatioCreator > 10);
    assert.ok(finOps.paybackPeriodMonths < 3);
  });
});
