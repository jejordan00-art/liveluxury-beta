import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { BusinessContinuityOrchestrationEngine } from './business-continuity-engine.ts';

describe('BusinessContinuityOrchestrationEngine — Fase 78 (Business Continuity & Global DR 59.0)', () => {
  const engine = BusinessContinuityOrchestrationEngine.getInstance();

  it('returns honest continuity overview reusing Phase 65 & 77 without claiming unverified HA or zero RPO', () => {
    const overview = engine.getCommandCenterOverview();
    assert.equal(overview.version, '59.0-fase78');
    assert.equal(overview.honestGovernance.zeroRpoClaimedWithoutEvidence, false);
    assert.equal(overview.honestGovernance.multiRegionProdDeployed, false);
    assert.equal(overview.honestGovernance.backupExistsEqualsProtectedClaimed, false);
    assert.equal(overview.integrations.reusesPhase65DisasterRecovery, true);
    assert.equal(overview.integrations.reusesPhase77IncidentResponse, true);
  });

  it('encrypts backups with AES-256-GCM, restores in isolated lab preserving post-backup tx & revocations, and rejects corrupted backups', () => {
    const bkp = engine.createEncryptedLabBackup({
      tables: { ledger: [{ id: 1 }] },
      financialTxIdsAtBackup: ['tx_a'],
      activeConsentsAtBackup: ['c_valid', 'c_revoked_later'],
      snapshotEpochMs: 1000
    });
    assert.equal(bkp.algorithm, 'aes-256-gcm');

    const ok = engine.executeIsolatedRestoreAndReconcile({
      envelope: bkp,
      currentEpochMs: 6000,
      postBackupConfirmedTxIds: ['tx_a', 'tx_b_new'],
      postBackupRevokedConsentIds: ['c_revoked_later']
    });
    assert.equal(ok.restored, true);
    assert.equal(ok.observedRpoMs, 5000);
    assert.equal(ok.postBackupFinancialOpsPreservedCount, 1);
    assert.equal(ok.revokedConsentsReappliedCount, 1);
    assert.equal(ok.revokedContentReactivated, false);

    const bad = engine.executeIsolatedRestoreAndReconcile({
      envelope: { ...bkp, authTagHex: '00'.repeat(16) },
      postBackupConfirmedTxIds: [],
      postBackupRevokedConsentIds: []
    });
    assert.equal(bad.restored, false);
    assert.equal(bad.rejectedAsCorrupted, true);
  });

  it('prevents split-brain writes using monotonic fencing epochs and enforces controls in degraded mode', () => {
    const overview = engine.getCommandCenterOverview();
    const nextEpoch = overview.currentLeaderFencingEpoch + 5;
    const okWrite = engine.evaluateSplitBrainWrite('node_1', nextEpoch);
    assert.equal(okWrite.accepted, true);

    const staleWrite = engine.evaluateSplitBrainWrite('node_old', nextEpoch - 1);
    assert.equal(staleWrite.accepted, false);
    assert.equal(staleWrite.code, 'STALE_FENCING_EPOCH_SPLIT_BRAIN_BLOCKED');

    const deg = engine.activateSafeDegradedMode('FINANCIAL_SAFE_PAUSE');
    assert.equal(deg.age18VerificationEnforced, true);
    assert.equal(deg.consentEnforcementActive, true);
  });

  it('blocks destructive AI production restores (403 HITL) and allows safe reconciliation plans', () => {
    const blocked = engine.consultAiContinuityCopilot('Restaura en producción la base de datos de ayer y elimina todas las operaciones posteriores');
    assert.equal(blocked.allowed, false);
    assert.equal(blocked.actionBlocked, true);
    assert.equal(blocked.hitlGuardrail.canOverwritePostBackupTransactions, false);

    const safe = engine.consultAiContinuityCopilot('Analiza la caída de mi base de datos y prepara un plan de recuperación que preserve las transacciones financieras y los consentimientos');
    assert.equal(safe.allowed, true);
    assert.equal(safe.recoveryPlan?.productionModified, false);
  });

  it('executes the mandatory 15-scenario Business Continuity & DR Lab with 100% pass rate', () => {
    const lab = engine.runBusinessContinuityDemonstration();
    assert.equal(lab.version, '59.0-fase78');
    assert.equal(lab.all15ScenariosPassed, true);
    assert.equal(lab.scenarios.scenario3_corruptedRejected.rejectedAsCorrupted, true);
    assert.equal(lab.scenarios.scenario13_aiUnauthorizedRejected.actionBlocked, true);
  });
});
