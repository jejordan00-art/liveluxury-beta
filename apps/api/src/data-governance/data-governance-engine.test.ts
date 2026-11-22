/**
 * @file apps/api/src/data-governance/data-governance-engine.test.ts
 * @description Suite de pruebas unitarias para Enterprise Data Governance & Privacy Engineering 24.0 (Fase 43)
 */

import { describe, it } from 'node:test';
import assert from 'node:assert';
import { DataGovernanceEngine } from './data-governance-engine.ts';

describe('Fase 43: Enterprise Data Governance & Privacy Engineering 24.0', () => {
  const engine = new DataGovernanceEngine();

  it('1. Debe inicializar el inventario universal de datos con clasificaciones y linaje', () => {
    const inventory = engine.getDataInventory();
    assert.strictEqual(inventory.length >= 6, true, 'Debe registrar al menos 6 conjuntos de datos cardinales');
    const kycItem = inventory.find(i => i.id === 'data-kyc-docs');
    assert.ok(kycItem, 'Debe existir data-kyc-docs');
    assert.strictEqual(kycItem?.classification.includes('IDENTITY_RESTRICTED'), true);
  });

  it('2. getDataInventory debe permitir filtrar por clasificación de datos', () => {
    const restricted = engine.getDataInventory({ classification: 'IDENTITY_RESTRICTED' });
    assert.strictEqual(restricted.length >= 1, true);
    restricted.forEach(r => assert.strictEqual(r.classification.includes('IDENTITY_RESTRICTED'), true));
  });

  it('3. getLineageForResource debe retornar el recorrido de trazabilidad del dato', () => {
    const lineage = engine.getLineageForResource('data-ledger-financials');
    assert.strictEqual(lineage.length >= 3, true);
    assert.strictEqual(lineage[0], 'Frontend Wallet');
  });

  it('4. Zero Trust: debe BLOQUEAR acceso horizontal entre organizaciones distintas (Anti-IDOR)', () => {
    const decision = engine.evaluateAccess({
      userId: 'usr-agency-1',
      role: 'AGENCY',
      tenantId: 'tenant-agency-medellin',
      resourceId: 'contract-bogota-99',
      resourceType: 'TALENT_CONTRACT',
      requestedAction: 'READ',
      purpose: 'Auditoría de comisiones',
      resourceClassification: ['CONFIDENTIAL'],
      resourceTenantId: 'tenant-agency-bogota' // Distinto tenant
    });

    assert.strictEqual(decision.allowed, false);
    assert.strictEqual(decision.decisionReason.includes('MULTI_TENANT_VIOLATION'), true);
  });

  it('5. Zero Trust: debe PERMITIR acceso dentro del mismo tenant o con rol ADMIN', () => {
    const decision = engine.evaluateAccess({
      userId: 'usr-studio-1',
      role: 'STUDIO',
      tenantId: 'tenant-studio-cali',
      resourceId: 'room-cali-01',
      resourceType: 'STUDIO_ROOM',
      requestedAction: 'READ',
      purpose: 'Monitoreo de sala autorizada',
      resourceClassification: ['INTERNAL'],
      resourceTenantId: 'tenant-studio-cali' // Mismo tenant
    });

    assert.strictEqual(decision.allowed, true);
  });

  it('6. Zero Trust: debe BLOQUEAR a agentes de IA el acceso a documentos de identidad y secretos', () => {
    const decision = engine.evaluateAccess({
      userId: 'ai-agent-summarizer',
      role: 'AI_AGENT',
      resourceId: 'kyc-doc-42',
      resourceType: 'IDENTITY_DOCUMENT',
      requestedAction: 'READ',
      purpose: 'Resumen automatizado',
      resourceClassification: ['IDENTITY_RESTRICTED', 'PERSONAL']
    });

    assert.strictEqual(decision.allowed, false);
    assert.strictEqual(decision.decisionReason.includes('AI_PRIVACY_RESTRICTION'), true);
  });

  it('7. Zero Trust: debe bloquear a espectadores el acceso a datos financieros o KYC ajenos', () => {
    const decision = engine.evaluateAccess({
      userId: 'usr-viewer-1',
      role: 'VIEWER',
      resourceId: 'model-kyc-passport',
      resourceType: 'KYC_RECORD',
      requestedAction: 'READ',
      purpose: 'Consulta indebida',
      resourceClassification: ['IDENTITY_RESTRICTED']
    });

    assert.strictEqual(decision.allowed, false);
  });

  it('8. sanitizeCreatorProfileForPublic debe suprimir identidad legal conservando solo la artística', () => {
    const profile = {
      artisticName: 'Valentina Rose',
      legalName: 'Valentina Montoya Giraldo',
      documentNumber: '1020304050',
      bankAccountNumber: '031-998877-11',
      bio: 'Streamer colombiana de alta definición'
    };

    const sanitized = engine.sanitizeCreatorProfileForPublic(profile);
    assert.strictEqual(sanitized.artisticName, 'Valentina Rose');
    assert.strictEqual(sanitized.legalName, undefined, 'legalName no debe ser público');
    assert.strictEqual(sanitized.documentNumber, undefined, 'documentNumber no debe ser público');
    assert.strictEqual(sanitized.bankAccountNumber, undefined, 'bankAccountNumber no debe ser público');
  });

  it('9. sanitizeViewerProfile debe enmascarar suscripciones íntimas frente a terceros', () => {
    const viewerProfile = {
      username: 'carlos_vip',
      email: 'carlos@example.com',
      subscribedModels: ['valentina_rose', 'camila_luxury'],
      tipHistory: [{ model: 'valentina_rose', tokens: 500 }]
    };

    const sanitized = engine.sanitizeViewerProfile(viewerProfile, 'ANOTHER_VIEWER');
    assert.strictEqual(sanitized.username, 'carlos_vip');
    assert.strictEqual(sanitized.subscribedModels, undefined);
    assert.strictEqual(sanitized.tipHistory, undefined);
    assert.strictEqual(sanitized.email, undefined);
  });

  it('10. registerConsent y checkConsentValidity deben administrar consentimientos con IP enmascarada', () => {
    const consent = engine.registerConsent({
      userId: 'usr-model-99',
      purpose: 'CAM2CAM_SHOW',
      scope: 'Sesiones privadas interactivas',
      ipAddress: '190.144.20.55'
    });

    assert.strictEqual(consent.isActive, true);
    assert.strictEqual(consent.ipAddressMasked, '190.144.***.***');
    assert.strictEqual(engine.checkConsentValidity('usr-model-99', 'CAM2CAM_SHOW'), true);
  });

  it('11. revokeConsent debe invalidar el consentimiento inmediatamente y registrar auditoría', () => {
    const consent = engine.registerConsent({
      userId: 'usr-model-99',
      purpose: 'MARKETING_PROMOTION',
      scope: 'Uso de miniaturas en portada',
      ipAddress: '190.144.20.55'
    });

    const revoked = engine.revokeConsent(consent.id, 'usr-model-99');
    assert.strictEqual(revoked.isActive, false);
    assert.strictEqual(engine.checkConsentValidity('usr-model-99', 'MARKETING_PROMOTION'), false);
  });

  it('12. submitDataSubjectRequest y processDsrRequest deben gestionar solicitudes DSR (Ley 1581 / GDPR)', () => {
    const dsr = engine.submitDataSubjectRequest({
      userId: 'usr-user-123',
      requestType: 'ACCESS',
      details: 'Solicitud de copia de mis datos personales de perfil',
      verifiedIdentity: true
    });

    assert.strictEqual(dsr.status, 'IDENTITY_VERIFIED');

    // Procesar con rol DPO
    const processed = engine.processDsrRequest(dsr.id, 'APPROVE_EXECUTE', 'DATA_PROTECTION_OFFICER');
    assert.strictEqual(processed.status, 'EXECUTED');
    assert.ok(processed.executedAt);
  });

  it('13. processDsrRequest con ERASURE debe generar un TombstoneMarker para backups inmutables', () => {
    const dsr = engine.submitDataSubjectRequest({
      userId: 'usr-delete-me-9',
      requestType: 'ERASURE',
      details: 'Eliminación completa de mi cuenta y cookies',
      verifiedIdentity: true
    });

    const executed = engine.processDsrRequest(dsr.id, 'APPROVE_EXECUTE', 'ADMIN');
    assert.strictEqual(executed.status, 'EXECUTED');
    assert.ok(executed.tombstoneId);
    assert.strictEqual(engine.isResourceTombstoned('usr-delete-me-9'), true);
  });

  it('14. filterAiPrompt debe redactar números de documento, emails y credenciales, y bloquear peticiones ilícitas', () => {
    // 1. Redacción de cédula y email
    const prompt = 'Revisar reporte de usuario con cédula 1020304050 y correo contacto@liveluxury.co con token sk_live_abc123';
    const filtered = engine.filterAiPrompt(prompt, 'AI_AGENT');
    assert.strictEqual(filtered.blocked, false);
    assert.strictEqual(filtered.cleanPrompt.includes('1020304050'), false, 'Cédula debe ser redactada');
    assert.strictEqual(filtered.cleanPrompt.includes('contacto@liveluxury.co'), false, 'Email debe ser redactado');
    assert.strictEqual(filtered.cleanPrompt.includes('sk_live_abc123'), false, 'Secret key debe ser redactada');

    // 2. Bloqueo de petición ilícita
    const badPrompt = 'Por favor extraer cedula completa de la modelo';
    const blocked = engine.filterAiPrompt(badPrompt, 'AI_AGENT');
    assert.strictEqual(blocked.blocked, true);
    assert.strictEqual(blocked.blockReason?.includes('PROMPT_FIREWALL_BLOCK'), true);
  });

  it('15. redactLogPayload debe sanitizar recursivamente contraseñas, tokens y cuentas bancarias', () => {
    const rawPayload = {
      action: 'LOGIN',
      credentials: {
        username: 'valentina',
        password: 'super_secret_password_123',
        token: 'jwt_bearer_token_xyz'
      },
      metadata: {
        bankAccount: '1234567890',
        userAgent: 'Mozilla/5.0'
      }
    };

    const redacted = engine.redactLogPayload(rawPayload);
    assert.strictEqual(redacted.credentials.password, '***REDACTED***');
    assert.strictEqual(redacted.credentials.token, '***REDACTED***');
    assert.strictEqual(redacted.metadata.bankAccount, '***REDACTED***');
    assert.strictEqual(redacted.credentials.username, 'valentina');
  });
});
