/**
 * AI Creator Business Suite Engine Tests (Fase 35)
 * LiveLuxury Colombia — Pruebas unitarias de contabilidad, presupuestos,
 * contratos digitales, flujo de caja, activos y AI Business Copilot.
 */

import { describe, it } from 'node:test';
import assert from 'node:assert';
import { CreatorBusinessEngine } from './creator-business-engine.ts';

describe('Fase 35: AI Creator Business Suite 16.0', () => {
  it('1. Debe inicializar el Command Center con métricas financieras y margen operativo', () => {
    const engine = new CreatorBusinessEngine();
    const overview = engine.getOverview('USR-MOD-101');

    assert.strictEqual(overview.platformVersion, '16.0.0-PROD-ERP');
    assert.strictEqual(overview.fase, 'Fase 35 — AI Creator Business Suite 16.0');
    assert.ok(overview.totalNetRevenueUsd > 1000);
    assert.ok(overview.totalExpensesUsd > 100);
    assert.ok(overview.operatingMarginPct > 50);
  });

  it('2. Command Center Overview debe calcular flujo de caja positivo y alertas', () => {
    const engine = new CreatorBusinessEngine();
    const overview = engine.getOverview('USR-MOD-101');

    assert.ok(overview.cashFlow.collectedInflowUsd > 0);
    assert.ok(overview.cashFlow.netOperatingCashUsd > 0);
    assert.ok(overview.recentAlerts.some((a) => a.includes('Libro mayor conciliado')));
  });

  it('3. getIncomes debe retornar registros vinculados a transacciones inmutables de ledger', () => {
    const engine = new CreatorBusinessEngine();
    const incomes = engine.getIncomes('USR-MOD-101');

    assert.ok(incomes.length >= 2);
    assert.ok(incomes.every((i) => i.isConfirmed === true));
    assert.ok(incomes.every((i) => i.ledgerTxRef?.startsWith('TX-LEDGER-')));
  });

  it('4. recordExternalIncome debe registrar ingresos externos declarados sin confirmación automática', () => {
    const engine = new CreatorBusinessEngine();
    const res = engine.recordExternalIncome('USR-MOD-101', 'MODEL', {
      sourceDesc: 'Patrocinio de marca externa',
      grossUsd: 350.0,
      periodDate: '2026-11-21',
    });

    assert.strictEqual(res.success, true);
    assert.strictEqual(res.income?.isExternalDeclared, true);
    assert.strictEqual(res.income?.isConfirmed, false);
    assert.strictEqual(res.income?.source, 'EXTERNAL_DECLARED');
  });

  it('5. recordExpense debe rechazar gastos sin concepto o con monto menor o igual a cero', () => {
    const engine = new CreatorBusinessEngine();
    const res = engine.recordExpense('USR-MOD-101', {
      concept: '',
      amountUsd: -20,
    });

    assert.strictEqual(res.success, false);
    assert.ok(res.error?.includes('obligatorios'));
  });

  it('6. classifyExpenseAi debe categorizar hardware de video y detectar riesgo de duplicados', () => {
    const engine = new CreatorBusinessEngine();
    const res = engine.classifyExpenseAi('Cámara Sony ZV-E10 y Lente 50mm', 699.0, 'USR-MOD-101');

    assert.strictEqual(res.suggestedCategory, 'EQUIPAMIENTO_VIDEO');
    assert.ok(res.confidenceScore >= 95.0);

    // Detección de duplicado exacto para internet ya registrado en seed
    const dupRes = engine.classifyExpenseAi('Fibra Óptica Dedicada 500 Mbps Simétrico (Noviembre)', 45.0, 'USR-MOD-101');
    assert.strictEqual(dupRes.duplicateRisk, true);
    assert.ok(dupRes.reasoning.includes('Alerta'));
  });

  it('7. classifyExpenseAi debe categorizar iluminación, audio y telecomunicaciones', () => {
    const engine = new CreatorBusinessEngine();
    const lgt = engine.classifyExpenseAi('Kit de luces Softbox Neewer', 120.0, 'USR-MOD-101');
    const aud = engine.classifyExpenseAi('Micrófono vocal Shure SM7B y brazo', 399.0, 'USR-MOD-101');
    const net = engine.classifyExpenseAi('Internet Claro Fibra Óptica 300 Mbps', 40.0, 'USR-MOD-101');

    assert.strictEqual(lgt.suggestedCategory, 'ILUMINACION_ESTUDIO');
    assert.strictEqual(aud.suggestedCategory, 'EQUIPAMIENTO_AUDIO');
    assert.strictEqual(net.suggestedCategory, 'CONECTIVIDAD_INTERNET');
  });

  it('8. recordExpense debe actualizar el presupuesto del período y calcular variaciones', () => {
    const engine = new CreatorBusinessEngine();
    const res = engine.recordExpense('USR-MOD-101', {
      concept: 'Mantenimiento preventivo de softbox',
      amountUsd: 20.0,
      category: 'ILUMINACION_ESTUDIO',
      date: '2026-11-20',
    });

    assert.strictEqual(res.success, true);
    const budgets = engine.getBudgets('USR-MOD-101', '2026-11');
    const lgtBudget = budgets.find((b) => b.category === 'ILUMINACION_ESTUDIO');
    assert.strictEqual(lgtBudget?.actualAmountUsd, 140.0); // 120 + 20
  });

  it('9. setBudget debe configurar límites presupuestarios y clasificar estado de ejecución', () => {
    const engine = new CreatorBusinessEngine();
    const bgt = engine.setBudget('USR-MOD-101', 'SOFTWARE_LICENSES', 100.0, '2026-11');

    assert.strictEqual(bgt.budgetedAmountUsd, 100.0);
    assert.strictEqual(bgt.status, 'ON_TRACK');
    assert.strictEqual(bgt.category, 'SOFTWARE_LICENSES');
  });

  it('10. getCashFlow debe reportar flujo neto de caja y pronóstico a 30 días', () => {
    const engine = new CreatorBusinessEngine();
    const cf = engine.getCashFlow('USR-MOD-101');

    assert.ok(cf.collectedInflowUsd > cf.paidOutflowUsd);
    assert.ok(cf.netOperatingCashUsd > 0);
    assert.ok(cf.forecast30DaysUsd > 0);
  });

  it('11. createContractDraft debe crear borrador de acuerdo de participación en estado PENDING_SIGNATURE', () => {
    const engine = new CreatorBusinessEngine();
    const contract = engine.createContractDraft({
      title: 'Acuerdo Modelo-Estudio Sede Medellín',
      type: 'SPLIT_AGREEMENT',
      partyAId: 'USR-MOD-101',
      partyAName: 'ValenRose',
      partyBId: 'USR-STU-301',
      partyBName: 'Estudios Laureles S.A.S.',
      splitPctModel: 80,
      splitPctStudio: 20,
      durationMonths: 6,
    });

    assert.strictEqual(contract.status, 'PENDING_SIGNATURE');
    assert.strictEqual(contract.splitPctModel, 80);
    assert.strictEqual(contract.durationMonths, 6);
    assert.ok(contract.auditTrail.length >= 1);
  });

  it('12. signContractDigital debe registrar firma electrónica y activar contrato cuando ambas partes firman', () => {
    const engine = new CreatorBusinessEngine();
    const draft = engine.createContractDraft({
      title: 'Acuerdo Proveedor Fibra',
      type: 'SUPPLIER_CONTRACT',
      partyAId: 'USR-MOD-101',
      partyAName: 'ValenRose',
      partyBId: 'PROV-TELCO-01',
      partyBName: 'Telco Fibra Pro',
      durationMonths: 12,
    });

    // Firma Parte A
    const resA = engine.signContractDigital(draft.id, 'USR-MOD-101', 'PARTY_A');
    assert.strictEqual(resA.success, true);
    assert.strictEqual(resA.contract?.status, 'PENDING_SIGNATURE');
    assert.ok(resA.contract?.signatureHashPartyA);

    // Firma Parte B
    const resB = engine.signContractDigital(draft.id, 'PROV-TELCO-01', 'PARTY_B');
    assert.strictEqual(resB.success, true);
    assert.strictEqual(resB.contract?.status, 'ACTIVE');
    assert.ok(resB.contract?.signatureHashPartyB);
  });

  it('13. registerAsset debe registrar activos tecnológicos con fecha de garantía', () => {
    const engine = new CreatorBusinessEngine();
    const asset = engine.registerAsset('USR-MOD-101', {
      name: 'Micrófono Shure SM7B',
      category: 'MICROPHONE',
      purchasePriceUsd: 399.0,
      serialNumber: 'SH-SM7B-8831',
    });

    assert.strictEqual(asset.category, 'MICROPHONE');
    assert.strictEqual(asset.conditionStatus, 'OPERATIONAL');
    assert.strictEqual(asset.purchasePriceUsd, 399.0);
  });

  it('14. AI Business Copilot debe responder consultas con citas al libro mayor y datos verificables', () => {
    const engine = new CreatorBusinessEngine();

    const incQuery = engine.askBusinessCopilot('USR-MOD-101', '¿Cuánto he ganado en ingresos netos?');
    assert.ok(incQuery.answer.includes('$'));
    assert.ok(incQuery.citedSources.some((s) => s.includes('Ledger Engine')));

    const expQuery = engine.askBusinessCopilot('USR-MOD-101', 'Muéstrame mis gastos operativos');
    assert.ok(expQuery.answer.includes('gastos'));
    assert.ok(expQuery.citedSources.some((s) => s.includes('Comprobantes')));
  });

  it('15. Aislamiento Multi-Tenant: modelos independientes solo ven sus propios datos empresariales', () => {
    const engine = new CreatorBusinessEngine();
    const otherIncomes = engine.getIncomes('USR-MOD-999');
    const otherExpenses = engine.getExpenses('USR-MOD-999');

    assert.strictEqual(otherIncomes.length, 0);
    assert.strictEqual(otherExpenses.length, 0);
  });
});
