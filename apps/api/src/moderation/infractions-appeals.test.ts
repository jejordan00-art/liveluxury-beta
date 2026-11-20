/**
 * apps/api/src/moderation/infractions-appeals.test.ts
 * Pruebas unitarias para Catálogo de Infracciones de 6 Niveles, Retención Preventiva y Apelaciones
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { InfractionsAndAppealsEngine } from './infractions-appeals.ts';

describe('Fase 8 - Catálogo de Infracciones (6 Niveles), Retención Preventiva de Tokens y Apelaciones', () => {
  it('registra infracción con nivel 5_PREVENTIVE_TOKEN_HOLD y retiene preventivamente los tokens indicados', () => {
    const engine = new InfractionsAndAppealsEngine();

    const inf = engine.registerInfraction({
      targetId: 'usr_model_valentina',
      targetRole: 'MODEL',
      ruleCode: 'RULE_UNVERIFIED_THIRD_PARTY',
      evidenceSummary: 'Sombra detectada en fondo del stream en minuto 42:10',
      reviewerId: 'MOD-COL-04',
      heldTokensAmount: 1200
    });

    assert.equal(inf.sanctionApplied, '5_PREVENTIVE_TOKEN_HOLD');
    assert.equal(inf.heldTokensAmount, 1200);
    assert.equal(inf.appealStatus, 'NONE');
  });

  it('permite presentar descargo/apelación y libera los tokens retenidos cuando el admin aprueba el descargo', () => {
    const engine = new InfractionsAndAppealsEngine();

    const inf = engine.registerInfraction({
      targetId: 'usr_model_valentina',
      targetRole: 'MODEL',
      ruleCode: 'RULE_UNVERIFIED_THIRD_PARTY',
      evidenceSummary: 'Sombra detectada en fondo del stream',
      reviewerId: 'MOD-COL-04',
      heldTokensAmount: 1200
    });

    const appealed = engine.submitAppeal({
      infractionId: inf.infractionId,
      appellantId: 'usr_model_valentina',
      statement: 'Era el reflejo de mi aro de luz LED en el espejo, adjunto fotografía del set vacío.'
    });

    assert.equal(appealed.appealStatus, 'PENDING_REVIEW');

    const resolved = engine.resolveAppeal({
      infractionId: inf.infractionId,
      adminReviewerId: 'ADMIN-LEGAL-01',
      upholdAppealAndReleaseTokens: true,
      resolutionNotes: 'Verificado video original: corresponde a aro de luz. Se liberan los 1,200 TEST.'
    });

    assert.equal(resolved.appealStatus, 'UPHELD_FUNDS_RELEASED');
    assert.equal(resolved.heldTokensAmount, 0);
    assert.equal(resolved.sanctionApplied, '1_WARNING');
  });
});
