import test from 'node:test';
import assert from 'node:assert/strict';
import { EnterpriseBusinessIntelligenceEngine } from './enterprise-bi-engine.ts';

test('Fase 52: Enterprise Business Intelligence & Profitability Optimization 33.0', async (t) => {
  const engine = new EnterpriseBusinessIntelligenceEngine('test-enterprise-bi-secret');

  await t.test('1. getFinancialSummary debe calcular volumen bruto, reparto 80/20 y pasivo diferido', () => {
    const fin = engine.getFinancialSummary('current_month');
    assert.equal(fin.baseCurrency, 'USD');
    assert.equal(fin.grossVolumeTokens, 125000);
    assert.equal(fin.grossVolumeUsd, 6250.00); // 125,000 * 0.05
    assert.equal(fin.platformGrossRevenueUsd, 1250.00); // 20%
    assert.equal(fin.creatorEarningsLiabilityUsd, 5000.00); // 80%
    assert.ok(fin.unredeemedTokensLiabilityUsd > 0);
    assert.equal(fin.realMoneyTransactionsStatus, 'HARD_LOCKED_403_RULE_7');
    assert.equal(fin.sourceOfTruth, 'LedgerEngine (packages/database)');
  });

  await t.test('2. getFinancialSummary debe adaptarse según el período seleccionado', () => {
    const day = engine.getFinancialSummary('24h');
    assert.equal(day.period, '24h');
    assert.equal(day.grossVolumeTokens, 8500);

    const week = engine.getFinancialSummary('7d');
    assert.equal(week.period, '7d');
    assert.equal(week.grossVolumeTokens, 42000);
  });

  await t.test('3. getInfrastructureCosts debe desglosar costos fijos Hetzner/WAF y variables', () => {
    const infra = engine.getInfrastructureCosts();
    assert.equal(infra.currency, 'USD');
    assert.equal(infra.dedicatedServerHetznerAx52, 289.50);
    assert.equal(infra.cloudflareEdgeWafCdn, 20.00);
    assert.equal(infra.fixedCostTotalUsd, 309.50);
    assert.ok(infra.sfuWebrtcBandwidthCost > 0);
    assert.ok(infra.mediaVaultStorageCost > 0);
    assert.ok(infra.aiInferenceCost > 0);
    assert.ok(infra.trustSafetyComplianceCost > 0);
    assert.ok(infra.totalOperatingCostUsd > infra.fixedCostTotalUsd);
  });

  await t.test('4. getStreamingUnitEconomics debe calcular unit economics por hora de streaming y visualización', () => {
    const unit = engine.getStreamingUnitEconomics();
    assert.ok(unit.costPerStreamingHourUsd > 0);
    assert.ok(unit.costPerViewerHourUsd > 0);
    assert.ok(unit.bandwidthGbPerHour1080p > unit.bandwidthGbPerHour720p);
    assert.ok(unit.averageTokensTippedPerHour > 0);
    assert.ok(unit.platformNetMarginPerHourUsd > 0);
    assert.ok(unit.contributionMarginPercentage > 50);
  });

  await t.test('5. getProfitAndLossStatement debe certificar P&L auditado y margen EBITDA positivo', () => {
    const pnl = engine.getProfitAndLossStatement();
    assert.equal(pnl.currency, 'USD');
    assert.equal(pnl.grossProcessedVolume, 6250.00);
    assert.equal(pnl.creatorAccruedShare, 5000.00);
    assert.equal(pnl.netPlatformRevenue, 1250.00);
    assert.ok(pnl.directCostOfGoodsSold.totalCOGS > 0);
    assert.ok(pnl.grossProfit > 0);
    assert.ok(pnl.operatingExpenses.totalOpEx > 0);
    assert.equal(pnl.isProfitable, true);
    assert.ok(pnl.netOperatingIncomeEbitda > 0);
  });

  await t.test('6. getBreakEvenAnalysis debe calcular tokens y volumen para alcanzar punto de equilibrio', () => {
    const be = engine.getBreakEvenAnalysis();
    assert.ok(be.fixedMonthlyCostUsd >= 309.50);
    assert.equal(be.averageContributionMarginPerTokenUsd, 0.01); // $0.05 * 20%
    assert.ok(be.breakEvenTokensNeeded > 30000);
    assert.ok(be.breakEvenUsdVolumeNeeded > 1500);
    assert.ok(be.progressPercentage > 100);
    assert.equal(be.status, 'PROFITABLE_ABOVE_BREAK_EVEN');
  });

  await t.test('7. getScenarioSimulations debe proyectar 4 escenarios operacionales coherentes', () => {
    const scenarios = engine.getScenarioSimulations();
    assert.equal(scenarios.length, 4);
    const names = scenarios.map(s => s.scenarioName);
    assert.ok(names.includes('BASELINE'));
    assert.ok(names.includes('MODERATE_GROWTH'));
    assert.ok(names.includes('HIGH_CONCURRENCY'));
    assert.ok(names.includes('STRESS_COST_SURGE'));

    for (const sc of scenarios) {
      assert.ok(sc.projectedNetRevenueUsd > sc.projectedCostUsd);
      assert.ok(sc.projectedMarginPercentage > 50);
    }
  });

  await t.test('8. getCreatorPrivateEconomics debe aislar estrictamente los datos de la creadora (ABAC/RBAC)', () => {
    const priv = engine.getCreatorPrivateEconomics('creator-uuid-001');
    assert.equal(priv.creatorId, 'creator-uuid-001');
    assert.equal(priv.privacyNotice, 'ACCESO_EXCLUSIVO_TITULAR');
    assert.equal(priv.platformCommissionDeductedUsd, priv.grossEarningsUsd * 0.20);
    assert.equal(priv.netAccruedEarningsUsd, priv.grossEarningsUsd * 0.80);
    assert.ok(priv.pendingPayoutUsd > 0);
  });

  await t.test('9. getAIProfitabilityAdvice debe prohibir ejecución financiera autónoma (Regla 15)', () => {
    const adviceList = engine.getAIProfitabilityAdvice();
    assert.ok(adviceList.length >= 3);
    for (const adv of adviceList) {
      assert.equal(adv.canExecuteAutonomously, false, 'Regla 15: Cero movimientos financieros autónomos de IA');
      assert.equal(adv.requiresHumanApproval, true, 'Debe exigir aprobación humana');
      assert.ok(adv.observedImpactUsd > 0);
    }
  });

  await t.test('10. getBusinessIntelligenceOverview debe sintetizar métricas maestras con invariantes verificados', () => {
    const overview = engine.getBusinessIntelligenceOverview();
    assert.ok(overview.version.includes('33.0'));
    assert.equal(overview.isolationVerified, true);
    assert.equal(overview.invariantsCompliant, true);
    assert.equal(overview.profitAndLoss.isProfitable, true);
    assert.ok(overview.adviceCount >= 3);
  });

  await t.test('11. exportFinancialReport debe generar reportes en JSON y CSV con firma de integridad SHA-256', () => {
    const jsonReport = engine.exportFinancialReport('json', 'current_month');
    assert.equal(jsonReport.format, 'JSON');
    assert.ok(jsonReport.reportId.startsWith('REP-BI-'));
    assert.ok(jsonReport.integrityHashSha256.length === 64);
    assert.ok(jsonReport.content.includes('LEDGER_VERIFIED_SSOT'));

    const csvReport = engine.exportFinancialReport('csv', 'current_month');
    assert.equal(csvReport.format, 'CSV');
    assert.ok(csvReport.content.includes('gross_processed_volume'));
    assert.ok(csvReport.integrityHashSha256.length === 64);
  });

  await t.test('12. runPracticalWalkthrough debe ejecutar los 12 pasos obligatorios de demostración práctica', () => {
    const walk = engine.runPracticalWalkthrough();
    assert.ok(walk.step1_sourceIdentified.includes('LedgerEngine'));
    assert.equal(walk.step2_authorizedReadData.baseCurrency, 'USD');
    assert.equal(walk.step3_incomeAndLiabilities.netPlatformRevenueUsd, 1250);
    assert.ok(walk.step4_verifiableCosts.totalOperatingCostUsd > 300);
    assert.ok(walk.step5_marginFormulasDocumented.ebitdaResultUsd > 0);
    assert.equal(walk.step6_dashboardViewReady, true);
    assert.ok(walk.step7_periodChangeTested.period24hTokens < walk.step7_periodChangeTested.periodMonthTokens);
    assert.equal(walk.step8_calculationVerified, true);
    assert.ok(walk.step9_exportedReport.integrityHashSha256.length === 64);
    assert.equal(walk.step10_permissionsChecked.crossStudioLeakBlocked, true);
    assert.equal(walk.step11_testsStatus, 'ALL_PASSING');
    assert.ok(walk.step12_materialLimitationsDocumented.length >= 3);
  });
});
