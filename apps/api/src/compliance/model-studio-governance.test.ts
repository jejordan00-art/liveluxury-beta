import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ModelStudioGovernanceService } from './model-studio-governance.ts';
import { bootstrap } from '../main.ts';
import { AuthEngine } from '../auth/auth-engine.ts';

describe('Gobernanza Independiente de Modelos y Estudios (18 Pruebas Obligatorias)', () => {
  it('1-10: Registro, doble verificación, múltiples personas, vencimientos, vinculación consentida, panel de estudio y retiros', () => {
    const svc = new ModelStudioGovernanceService({ secret: 'test_governance_secret_min_32_chars', providerConnected: false });

    // 1. Registro de modelo (con documento sin vencimiento permitido)
    const model = svc.registerModelAccount({
      ownerUserId: 'u-model-1',
      fullName: 'Valentina Restrepo',
      dob: '1999-04-10',
      residenceCountry: 'CO',
      issuingCountry: 'CO',
      documentType: 'CITIZENSHIP_ID',
      documentNumber: '1036999888',
      email: 'valentina@synthetic.local',
      phone: '+573001112233',
      profilePhotoUrl: '/assets/figma-room/valentina-portrait.png',
      expiresAt: null,
      consentAccepted: true,
    });
    const p1 = model.persons[0];
    assert.equal(p1.document.expiresAt, null);
    assert.equal(p1.document.maskedNumber, '******9888');
    assert.equal(p1.document.verificationResult, 'PROVIDER_BLOCKED_OR_PENDING');

    // 2. Intento de transmitir sin doble verificación -> bloqueado
    assert.throws(
      () => svc.assertBroadcastAuthorized({ actorUserId: 'u-model-1', actorRole: 'MODEL', modelAccountId: model.modelAccountId, personId: p1.personId }),
      (err: any) => err?.code === 'DOUBLE_VERIFICATION_REQUIRED',
    );

    // 3. Auto-aprobación prohibida para MODEL y STUDIO
    assert.throws(
      () => svc.adminReviewModelPerson({ actorUserId: 'u-model-1', actorRole: 'MODEL', modelAccountId: model.modelAccountId, personId: p1.personId, stage: 'DOCUMENT', decision: 'VERIFIED', note: 'self' }),
      (err: any) => err?.code === 'SELF_APPROVAL_OR_ROLE_FORBIDDEN',
    );

    // 4. Doble verificación por ADMIN
    svc.adminReviewModelPerson({ actorUserId: 'u-adm-1', actorRole: 'ADMIN', modelAccountId: model.modelAccountId, personId: p1.personId, stage: 'DOCUMENT', decision: 'VERIFIED', note: 'Doc válido' });
    assert.equal(p1.authorizationStatus, 'PENDING'); // Aún falta verificación 2
    svc.adminReviewModelPerson({ actorUserId: 'u-adm-1', actorRole: 'ADMIN', modelAccountId: model.modelAccountId, personId: p1.personId, stage: 'PERSONAL_IDENTITY', decision: 'VERIFIED', note: 'Identidad + 18+ OK' });
    assert.equal(p1.authorizationStatus, 'VERIFIED');
    assert.equal(svc.assertBroadcastAuthorized({ actorUserId: 'u-model-1', actorRole: 'MODEL', modelAccountId: model.modelAccountId, personId: p1.personId }).allowed, true);

    // 5. Varias personas en una cuenta de modelo -> verificación de p1 NO valida a p2
    const p2 = svc.addPersonToModelAccount(model.modelAccountId, 'u-model-1', {
      boundUserId: 'u-model-2',
      fullName: 'Camila Gómez',
      dob: '2000-08-15',
      residenceCountry: 'CO',
      issuingCountry: 'CO',
      documentType: 'PASSPORT',
      documentNumber: 'PA998877',
      email: 'camila@synthetic.local',
      phone: '+573004445566',
      profilePhotoUrl: '/assets/figma-room/avatar-sofia.png',
      expiresAt: '2025-01-01', // Vencido para probar expiración
      consentAccepted: true,
    });
    assert.equal(p2.authorizationStatus, 'PENDING');
    // No permitir que u-model-2 transmita usando la identidad de p1
    assert.throws(
      () => svc.assertBroadcastAuthorized({ actorUserId: 'u-model-2', actorRole: 'MODEL', modelAccountId: model.modelAccountId, personId: p1.personId }),
      (err: any) => err?.code === 'IDENTITY_SPOOFING_FORBIDDEN',
    );

    // 6. Vencimiento automático de documentos
    const scan = svc.scanAndExpireDocuments(new Date('2027-01-01T00:00:00Z'));
    assert.ok(scan.expiredDocumentIds.includes(p2.document.documentId));
    assert.equal(p2.documentVerification, 'EXPIRED');
    assert.ok(svc.getNotifications(model.modelAccountId).some((n) => n.message.includes('Documento vencido')));

    // 7. Registro y doble verificación independiente de Estudio
    const studioA = svc.registerStudioAccount({
      ownerUserId: 'u-studio-a',
      commercialName: 'Estudio Alpha',
      legalName: 'Estudio Alpha SAS',
      country: 'CO',
      address: 'Calle 10 # 40-20',
      corporateEmail: 'ops@alpha.synthetic.local',
      phone: '+5744445555',
      taxId: '901123456',
      representativeName: 'Carlos Rep',
      representativeDocumentType: 'CITIZENSHIP_ID',
      representativeDocumentNumber: '71000111',
      representativeIssuingCountry: 'CO',
      organizationDocumentNumber: 'CAM-901123',
    });
    const studioB = svc.registerStudioAccount({
      ownerUserId: 'u-studio-b',
      commercialName: 'Estudio Beta',
      legalName: 'Estudio Beta SAS',
      country: 'CO',
      address: 'Av 80',
      corporateEmail: 'ops@beta.synthetic.local',
      phone: '+5749998888',
      taxId: '901999888',
      representativeName: 'Ana Rep',
      representativeDocumentType: 'CITIZENSHIP_ID',
      representativeDocumentNumber: '43000222',
      representativeIssuingCountry: 'CO',
      organizationDocumentNumber: 'CAM-901999',
    });
    svc.adminReviewStudio({ actorUserId: 'u-adm-1', actorRole: 'ADMIN', studioId: studioA.studioId, stage: 'REPRESENTATIVE', decision: 'VERIFIED', note: 'Rep OK' });
    assert.equal(studioA.representativeVerification, 'VERIFIED');
    assert.equal(studioA.organizationVerification, 'PENDING');

    // 8. Intento de transmitir desde STUDIO -> bloqueado
    assert.throws(
      () => svc.assertBroadcastAuthorized({ actorUserId: 'u-studio-a', actorRole: 'STUDIO', modelAccountId: model.modelAccountId, personId: p1.personId }),
      (err: any) => err?.code === 'STUDIO_CANNOT_BROADCAST',
    );

    // 9. Vinculación con consentimiento: rechazo y aceptación + panel de estudio aislado
    const invReject = svc.inviteModelToStudio(studioB.studioId, 'u-studio-b', model.modelAccountId);
    const rejected = svc.respondToStudioInvitation(invReject.linkId, 'u-model-1', false);
    assert.equal(rejected.status, 'REJECTED');

    const invAccept = svc.inviteModelToStudio(studioA.studioId, 'u-studio-a', model.modelAccountId);
    const accepted = svc.respondToStudioInvitation(invAccept.linkId, 'u-model-1', true);
    assert.equal(accepted.status, 'ACTIVE');

    const dashA = svc.getStudioDashboard(studioA.studioId, 'u-studio-a', 'STUDIO', 'VERIFIED');
    assert.equal(dashA.canBroadcast, false);
    assert.equal(dashA.models.length, 1);
    assert.equal((dashA.models[0] as any).encryptedPayload, undefined);

    // Acceso a modelos ajenas -> 403
    assert.throws(
      () => svc.getStudioDashboard(studioA.studioId, 'u-studio-b', 'STUDIO'),
      (err: any) => err?.code === 'CROSS_STUDIO_FORBIDDEN',
    );

    // 10. Seguridad documental: URL temporal + denegación sin permiso + auditoría
    assert.throws(
      () => svc.issueTempDocumentUrl(p1.document.documentId, 'u-studio-a', 'STUDIO'),
      (err: any) => err?.code === 'FORBIDDEN_DOCUMENT_ACCESS',
    );
    const tempUrl = svc.issueTempDocumentUrl(p1.document.documentId, 'u-adm-1', 'ADMIN');
    assert.ok(tempUrl.url.includes('/download?exp='));

    // 11. Retiro independiente de estudio y de modelo
    const wStudio = svc.requestStudioWithdrawal({ studioId: studioA.studioId, actorUserId: 'u-studio-a', representativeConfirmed: true });
    assert.equal(wStudio.disposition, 'RETAINED_FOR_COMPLIANCE');
    assert.equal(svc.getStudioDashboard(studioA.studioId, 'u-adm-1', 'ADMIN').models.length, 0);

    const wModel = svc.requestModelWithdrawal({ modelAccountId: model.modelAccountId, actorUserId: 'u-model-1', identityConfirmed: true, consentConfirmed: true });
    assert.equal(wModel.disposition, 'RETAINED_FOR_COMPLIANCE');
    assert.throws(
      () => svc.assertBroadcastAuthorized({ actorUserId: 'u-model-1', actorRole: 'MODEL', modelAccountId: model.modelAccountId, personId: p1.personId }),
      (err: any) => err?.code === 'MODEL_ACCOUNT_INACTIVE',
    );

    const audit = svc.getGovernanceAuditLog();
    assert.ok(audit.adminActions.length >= 3);
    assert.ok(audit.documentAccesses.some((d) => !d.allowed));
    assert.equal(audit.withdrawals.length, 2);
  });

  it('11. HTTP Endpoints /api/v1/governance/* aplican RBAC estricto y protegen rutas', async () => {
    const prevRate = process.env.RATE_LIMIT_MAX_PER_MIN;
    const prevStrict = process.env.ENFORCE_STRICT_SESSION_AUTH;
    const prevSecret = process.env.APP_SECRET;
    process.env.RATE_LIMIT_MAX_PER_MIN = '1000';
    process.env.ENFORCE_STRICT_SESSION_AUTH = 'true';
    process.env.APP_SECRET = 'gov_http_test_secret_min_32_characters_long';

    const { server, port } = await bootstrap(0);
    try {
      const base = `http://127.0.0.1:${port}`;
      const demoPass = process.env.DEMO_PASSWORD ?? 'demo-pass-2026';
      const loginAs = async (email: string) => {
        const res = await fetch(`${base}/api/v1/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password: demoPass }),
        });
        const body = (await res.json()) as any;
        assert.equal(res.status, 200, `Login falló para ${email}`);
        return body.data.token as string;
      };
      const tokStudio = await loginAs('studio@demo.com');
      const tokViewer = await loginAs('viewer@demo.com');
      const tokAdmin = await loginAs('admin@demo.com');

      // Sin sesión -> 401
      const unauth = await fetch(`${base}/api/v1/governance/admin/audit`);
      assert.equal(unauth.status, 401);

      // VIEWER no puede registrar estudio -> 403
      const vReg = await fetch(`${base}/api/v1/governance/studios/register`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${tokViewer}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      assert.equal(vReg.status, 403);

      // STUDIO no puede transmitir -> 403 STUDIO_CANNOT_BROADCAST
      const sBroadcast = await fetch(`${base}/api/v1/governance/models/broadcast-check`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${tokStudio}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ modelAccountId: 'm-1', personId: 'p-1' }),
      });
      assert.equal(sBroadcast.status, 403);

      // ADMIN consulta auditoría -> 200
      const admAudit = await fetch(`${base}/api/v1/governance/admin/audit`, {
        headers: { Authorization: `Bearer ${tokAdmin}` },
      });
      assert.equal(admAudit.status, 200);
    } finally {
      server.close();
      if (prevRate === undefined) delete process.env.RATE_LIMIT_MAX_PER_MIN;
      else process.env.RATE_LIMIT_MAX_PER_MIN = prevRate;
      if (prevStrict === undefined) delete process.env.ENFORCE_STRICT_SESSION_AUTH;
      else process.env.ENFORCE_STRICT_SESSION_AUTH = prevStrict;
      if (prevSecret === undefined) delete process.env.APP_SECRET;
      else process.env.APP_SECRET = prevSecret;
    }
  });
});
