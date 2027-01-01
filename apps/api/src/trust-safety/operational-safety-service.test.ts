import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { OperationalSafetyService } from './operational-safety-service.ts';
import type { AuthSessionPayload } from '../auth/types.ts';

function s(userId: string, role: AuthSessionPayload['role']): AuthSessionPayload {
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

describe('PROMPT 24 - Seguridad Operativa, Reportes, Bloqueos, Auditoría y Widget VIP', () => {
  it('protege denuncias privadas, bloqueos en backend, moderación y auditoría inmutable', () => {
    const svc = new OperationalSafetyService();
    const viewer1 = s('viewer_1', 'VIEWER');
    const viewer2 = s('viewer_2', 'VIEWER');
    const model1 = s('model_1', 'MODEL');
    const mod1 = s('mod_1', 'MODERATOR');
    const admin1 = s('admin_1', 'ADMIN');

    // 1 & 2. Registro de denuncia y aislamiento privado (viewer_2 no lee denuncia de viewer_1)
    const rep = svc.submitReport(viewer1, {
      targetUserId: viewer2.userId,
      category: 'HARASSMENT',
      description: 'Mensajes abusivos repetidos en sala pública.',
    });
    assert.equal(rep.status, 201);
    assert.equal(svc.getReport(viewer2, rep.report!.reportId).status, 403);
    assert.equal(svc.getReport(viewer1, rep.report!.reportId).status, 200);

    // 5. Moderación proporcional (VIEWER no puede moderar; MODERATOR sí)
    assert.equal(svc.moderateReport(viewer1, rep.report!.reportId, 'RESOLVED', 'Auto').status, 403);
    assert.equal(svc.moderateReport(mod1, rep.report!.reportId, 'UNDER_REVIEW', 'En revisión').status, 200);

    // 3 & 4. Bloqueo de usuarios en backend; bloqueado no puede desbloquearse
    assert.equal(svc.applyUserRestriction(model1, viewer2.userId, 'BLOCK', 'Acoso').status, 201);
    assert.equal(svc.canInteractOrEnterPrivateRoom(viewer2.userId, model1.userId).allowed, false);
    assert.equal(svc.removeUserRestriction(viewer2, viewer2.userId, 'BLOCK').status, 403);
    assert.equal(svc.removeUserRestriction(model1, viewer2.userId, 'BLOCK').status, 200);
    assert.equal(svc.canInteractOrEnterPrivateRoom(viewer2.userId, model1.userId).allowed, true);

    // Actividad sospechosa sin bloqueo discriminatorio por IP
    for (let i = 0; i < 4; i++) assert.equal(svc.recordAuthFailureAndDetectAnomaly('viewer_2').requiresStepUpChallenge, false);
    assert.equal(svc.recordAuthFailureAndDetectAnomaly('viewer_2').requiresStepUpChallenge, true);

    // 13. Auditoría administrativa inmutable (ADMIN no puede borrar sus propios registros)
    assert.equal(svc.deleteAuditEntry(admin1).status, 403);
    assert.equal(svc.getAuditLog(mod1).status, 403);
    assert.equal(svc.getAuditLog(admin1).status, 200);
  });

  it('14 & 15. Verifica que el widget VIP público ya no exponga 750 TEST ni Probar Recarga Válida', () => {
    const html = fs.readFileSync(path.resolve('platform_showcase.html'), 'utf8');
    assert.doesNotMatch(html, /750 TEST/);
    assert.doesNotMatch(html, /Probar Recarga Válida y Cambio Automático de Color/);
    assert.match(html, /id="admin-only-vip-simulator" class="hidden/);
  });
});
