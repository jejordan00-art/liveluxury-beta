import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { LegalAcceptanceService } from './legal-acceptance.ts';
import type { AuthSessionPayload } from '../auth/types.ts';

function session(userId: string, role: AuthSessionPayload['role']): AuthSessionPayload {
  const now = Math.floor(Date.now() / 1000);
  return {
    userId,
    email: `${userId}@example.com`,
    username: userId,
    role,
    isAgeVerified: true,
    country: 'CO',
    kycStatus: 'APPROVED',
    iat: now,
    exp: now + 3600,
  };
}

describe('PROMPT 21 - Sistema de Aceptación Legal, Versionado y BOLA/IDOR', () => {
  it('exige aceptación explícita, registra historial inmutable y requiere re-aceptación al actualizar versión', () => {
    const svc = new LegalAcceptanceService();
    const viewer = session('viewer_1', 'VIEWER');
    const other = session('viewer_2', 'VIEWER');
    const admin = session('admin_1', 'ADMIN');

    assert.equal(svc.listCurrentDocuments().length, 3);
    assert.equal(svc.hasAcceptedAllCurrent(viewer.userId).complete, false);

    // No permite aceptación implícita/automática
    assert.equal(
      svc.registerAcceptance(viewer, { documentType: 'PRIVACY_POLICY', explicitlyAccepted: false }).status,
      400,
    );

    // Acepta los 3 documentos vigentes
    for (const docType of ['PRIVACY_POLICY', 'TERMS_AND_CONDITIONS', 'COMMUNITY_GUIDELINES'] as const) {
      const res = svc.registerAcceptance(viewer, {
        documentType: docType,
        explicitlyAccepted: true,
        channel: 'WEB_REGISTER',
      });
      assert.equal(res.status, 201);
    }
    assert.equal(svc.hasAcceptedAllCurrent(viewer.userId).complete, true);

    // Aislamiento BOLA/IDOR y mutación prohibida
    assert.equal(svc.getUserHistory(other, viewer.userId).status, 403);
    assert.equal(svc.getUserHistory(admin, viewer.userId).status, 200);
    assert.equal(svc.rejectHistoryMutation().status, 403);

    // Solo ADMIN/SUPER_ADMIN actualiza versión, exigiendo nueva aceptación
    assert.equal(svc.bumpDocumentVersion(viewer, 'TERMS_AND_CONDITIONS', '1.1.0-beta').status, 403);
    assert.equal(svc.bumpDocumentVersion(admin, 'TERMS_AND_CONDITIONS', '1.1.0-beta').status, 200);
    assert.equal(svc.hasAcceptedAllCurrent(viewer.userId).complete, false);
    assert.deepEqual(svc.hasAcceptedAllCurrent(viewer.userId).missingDocuments, ['TERMS_AND_CONDITIONS']);
  });
});
