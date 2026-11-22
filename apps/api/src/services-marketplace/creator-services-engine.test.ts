import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CreatorServicesEngine, PROFESSIONAL_CATEGORIES } from './creator-services-engine.ts';

describe('Fase 36: Creator Services Marketplace 17.0', () => {
  it('1. Debe inicializar el motor con categorías profesionales y proveedor semilla', () => {
    const engine = new CreatorServicesEngine();
    const overview = engine.getMarketplaceOverview();

    assert.equal(overview.totalCategories, 24);
    assert.ok(overview.totalProviders >= 1);
    assert.ok(overview.totalServices >= 1);
    assert.ok(PROFESSIONAL_CATEGORIES.includes('Configuración OBS'));
    assert.ok(PROFESSIONAL_CATEGORIES.includes('Fotografía profesional'));
  });

  it('2. Debe rechazar el registro de un proveedor menor de edad (Ley 679/2001 y 18+)', () => {
    const engine = new CreatorServicesEngine();
    const result = engine.registerProvider({
      userId: 'user_teen',
      professionalName: 'Young Editor',
      accountType: 'FREELANCER',
      country: 'Colombia',
      languages: ['es'],
      categories: ['Edición de video'],
      experienceYears: 1,
      description: 'Editor novato',
      hourlyRateCop: 40000,
      workMode: 'REMOTE',
      isAdult: false
    });

    assert.equal(result.success, false);
    assert.match(result.error!, /18\+/);
  });

  it('3. Debe rechazar categorías prohibidas o no listadas para preservar la licitud del marketplace', () => {
    const engine = new CreatorServicesEngine();
    const result = engine.registerProvider({
      userId: 'user_invalid',
      professionalName: 'Non Allowed Service',
      accountType: 'FREELANCER',
      country: 'Colombia',
      languages: ['es'],
      categories: ['Servicio Presencial No Permitido' as any],
      experienceYears: 2,
      description: 'Intento de registro ilícito',
      hourlyRateCop: 50000,
      workMode: 'REMOTE',
      isAdult: true
    });

    assert.equal(result.success, false);
    assert.match(result.error!, /no está permitida/);
  });

  it('4. Debe registrar un nuevo proveedor con estado PENDING y badges sin verificar', () => {
    const engine = new CreatorServicesEngine();
    const result = engine.registerProvider({
      userId: 'user_lighting_pro',
      professionalName: 'IluminaStudio Pro',
      accountType: 'FREELANCER',
      country: 'Colombia',
      languages: ['es', 'en'],
      categories: ['Iluminación profesional', 'Configuración de cámaras'],
      experienceYears: 4,
      description: 'Calibración de paneles LED RGB y temperatura de color 5600K.',
      hourlyRateCop: 80000,
      workMode: 'HYBRID',
      isAdult: true
    });

    assert.equal(result.success, true);
    assert.ok(result.providerId);

    const provider = engine.getProvider(result.providerId!);
    assert.ok(provider);
    assert.equal(provider!.verificationStatus, 'PENDING');
    assert.equal(provider!.isApproved, false);
    assert.equal(provider!.verificationBadge.identityVerified, false);
  });

  it('5. Debe verificar credenciales y aprobar el perfil de un proveedor', () => {
    const engine = new CreatorServicesEngine();
    const reg = engine.registerProvider({
      userId: 'user_retouch_master',
      professionalName: 'Retouch Lab Medellín',
      accountType: 'AGENCY_STUDIO',
      country: 'Colombia',
      languages: ['es'],
      categories: ['Edición fotográfica', 'Revelado y procesamiento RAW'],
      experienceYears: 8,
      description: 'Retoque de alta fidelidad para galerías PPV.',
      hourlyRateCop: 110000,
      workMode: 'REMOTE',
      isAdult: true
    });

    const verified = engine.verifyProvider(reg.providerId!, {
      identityVerified: true,
      businessVerified: true,
      professionalLicenseVerified: true,
      academyCertified: true,
      approveProvider: true
    });

    assert.equal(verified.isApproved, true);
    assert.equal(verified.verificationStatus, 'VERIFIED');
    assert.equal(verified.verificationBadge.identityVerified, true);
    assert.equal(verified.verificationBadge.academyCertified, true);
  });

  it('6. Debe agregar ítems de portafolio generando marcas de agua protectoras', () => {
    const engine = new CreatorServicesEngine();
    const item = engine.addPortfolioItem('prov_obs_pro_01', {
      title: 'Muestra de Audio Sin Ruido OBS',
      category: 'Configuración OBS',
      mediaUrl: 'https://cdn.liveluxury.co/samples/audio_rnnoise.wav',
      description: 'Antes y después del filtro de supresión de eco y teclado mecánico.',
      tags: ['RNNoise', 'VST3']
    });

    assert.ok(item.id);
    assert.match(item.watermarkedUrl, /watermark=/);
    assert.equal(item.isOriginalProtected, true);
  });

  it('7. No debe permitir que un proveedor sin aprobar publique servicios', () => {
    const engine = new CreatorServicesEngine();
    const reg = engine.registerProvider({
      userId: 'user_unverified',
      professionalName: 'Pendiente Pro',
      accountType: 'FREELANCER',
      country: 'Colombia',
      languages: ['es'],
      categories: ['Diseño gráfico'],
      experienceYears: 1,
      description: 'Diseñador en espera',
      hourlyRateCop: 35000,
      workMode: 'REMOTE',
      isAdult: true
    });

    assert.throws(() => {
      engine.createServiceListing(reg.providerId!, {
        title: 'Banners y Miniaturas para salas',
        category: 'Diseño gráfico',
        description: 'Packs de gráficos',
        packages: {
          basic: { name: 'Pack 1', priceCop: 50000, deliveryDays: 1, revisions: 1, features: ['1 Banner'] },
          pro: { name: 'Pack 2', priceCop: 90000, deliveryDays: 2, revisions: 2, features: ['3 Banners'] },
          premium: { name: 'Pack 3', priceCop: 150000, deliveryDays: 3, revisions: 3, features: ['Completo'] }
        }
      });
    }, /Solo los proveedores aprobados/);
  });

  it('8. Debe permitir a un proveedor aprobado publicar paquetes de servicios (Básico, Pro, Premium)', () => {
    const engine = new CreatorServicesEngine();
    const service = engine.createServiceListing('prov_obs_pro_01', {
      title: 'Pack de Overlays y Animaciones Chaturbate',
      category: 'Configuración OBS',
      description: 'Animaciones integradas con metas de tokens y ruletas de premios.',
      packages: {
        basic: { name: 'Overlay Básico', priceCop: 80000, deliveryDays: 1, revisions: 1, features: ['1 Escena'] },
        pro: { name: 'Pack Completo', priceCop: 160000, deliveryDays: 2, revisions: 3, features: ['3 Escenas + Alertas'] },
        premium: { name: 'Show VIP Dinámico', priceCop: 290000, deliveryDays: 4, revisions: 5, features: ['Total automatizado'] }
      }
    });

    assert.ok(service.id);
    assert.equal(service.status, 'ACTIVE');
    assert.equal(service.packages.basic.priceCop, 80000);
    assert.equal(service.packages.premium.priceCop, 290000);
  });

  it('9. Debe realizar búsquedas inteligentes con filtros de categoría, texto y precio máximo', () => {
    const engine = new CreatorServicesEngine();
    const results = engine.searchServices({
      category: 'Configuración OBS',
      query: 'OBS',
      maxPriceCop: 200000,
      verifiedOnly: true
    });

    assert.ok(results.length >= 1);
    assert.equal(results[0].category, 'Configuración OBS');
  });

  it('10. AI Professional Matching debe inferir la necesidad y recomendar perfiles idóneos con explicación', () => {
    const engine = new CreatorServicesEngine();
    const match = engine.aiMatchProfessional('Tengo problemas con el eco de mi micrófono y la calidad de OBS en mis transmisiones');

    assert.equal(match.matchedCategory, 'Configuración OBS');
    assert.ok(match.recommendedProviders.length >= 1);
    assert.ok(match.recommendedProviders[0].matchScore >= 80);
    assert.match(match.recommendedProviders[0].explanation, /experiencia verificada/);
  });

  it('11. Debe crear solicitudes de proyecto y admitir cotizaciones estructuradas por hitos', () => {
    const engine = new CreatorServicesEngine();
    const request = engine.createProjectRequest({
      clientId: 'model_sofia_vip',
      clientType: 'MODEL',
      title: 'Calibración de cámara 4K y micrófono de condensador',
      category: 'Configuración OBS',
      description: 'Necesito configurar mi Sony ZV-E10 y Shure MV7 para evitar ruido ambiente.',
      budgetCop: 300000,
      workMode: 'REMOTE'
    });

    assert.ok(request.id);
    assert.equal(request.status, 'OPEN');

    const quotation = engine.submitQuotation({
      requestId: request.id,
      providerId: 'prov_obs_pro_01',
      clientId: request.clientId,
      amountCop: 260000,
      estimatedDays: 2,
      includedRevisions: 2,
      scopeDescription: 'Sesión de soporte remoto, perfiles de audio VST y preset OBS.',
      milestones: [
        { title: 'Auditoría inicial de audio y cámara', amountCop: 100000, dueDate: '2026-12-01' },
        { title: 'Entrega de perfiles y prueba en vivo', amountCop: 160000, dueDate: '2026-12-03' }
      ]
    });

    assert.ok(quotation.id);
    assert.equal(quotation.status, 'PROPOSED');
  });

  it('12. Debe aceptar cotización y generar contrato digital sellado con hash SHA-256 en sandbox', () => {
    const engine = new CreatorServicesEngine();
    const req = engine.createProjectRequest({
      clientId: 'model_laura_bogota',
      clientType: 'MODEL',
      title: 'Setup de iluminación 3 puntos',
      category: 'Configuración OBS',
      description: 'Ajuste de luces',
      budgetCop: 200000,
      workMode: 'REMOTE'
    });

    const quote = engine.submitQuotation({
      requestId: req.id,
      providerId: 'prov_obs_pro_01',
      clientId: req.clientId,
      amountCop: 200000,
      estimatedDays: 1,
      includedRevisions: 1,
      scopeDescription: 'Asesoría técnica remota',
      milestones: [{ title: 'Entrega final', amountCop: 200000, dueDate: '2026-12-05' }]
    });

    const contract = engine.acceptQuotationAndCreateContract(quote.id, req.clientId);

    assert.ok(contract.id);
    assert.equal(contract.status, 'CONTRACTED');
    assert.equal(contract.paymentStatus, 'FUNDS_HELD_SANDBOX');
    assert.equal(contract.totalAmountCop, 200000);
    assert.equal(contract.platformFeeCop, 20000); // 10%
    assert.equal(contract.providerNetCop, 180000);
    assert.ok(contract.digitalSignature.contractHashSha256.length === 64);
  });

  it('13. Debe gestionar la entrega de archivos con preview y solicitudes de revisión', () => {
    const engine = new CreatorServicesEngine();
    const req = engine.createProjectRequest({
      clientId: 'model_valeria',
      clientType: 'MODEL',
      title: 'Edición de clips teaser',
      category: 'Edición de video',
      description: 'Clips cortos',
      budgetCop: 150000,
      workMode: 'REMOTE'
    });

    const quote = engine.submitQuotation({
      requestId: req.id,
      providerId: 'prov_obs_pro_01',
      clientId: req.clientId,
      amountCop: 150000,
      estimatedDays: 2,
      includedRevisions: 2,
      scopeDescription: 'Edición de 3 reels',
      milestones: [{ title: 'Corte preliminar', amountCop: 150000, dueDate: '2026-12-02' }]
    });

    const contract = engine.acceptQuotationAndCreateContract(quote.id, req.clientId);
    const deliverable = engine.submitDeliverable({
      contractId: contract.id,
      milestoneId: contract.milestones[0].id,
      title: 'Primer borrador teaser',
      fileUrl: 'https://cdn.liveluxury.co/deliverables/clip_01.mp4'
    });

    assert.equal(deliverable.status, 'SUBMITTED');
    assert.match(deliverable.watermarkedPreviewUrl, /watermark=preview_draft/);

    const revised = engine.requestRevision(deliverable.id, req.clientId, 'Por favor ajustar el ritmo y la música de fondo en los primeros 5 segundos');
    assert.equal(revised.status, 'REVISION_REQUESTED');
    assert.match(revised.clientNotes!, /ritmo y la música/);
  });

  it('14. Debe permitir la aprobación de entregables y finalizar el contrato liberando fondos sandbox', () => {
    const engine = new CreatorServicesEngine();
    const req = engine.createProjectRequest({
      clientId: 'model_clara',
      clientType: 'MODEL',
      title: 'Optimización de escenas',
      category: 'Configuración OBS',
      description: 'Ajuste de escenas',
      budgetCop: 120000,
      workMode: 'REMOTE'
    });

    const quote = engine.submitQuotation({
      requestId: req.id,
      providerId: 'prov_obs_pro_01',
      clientId: req.clientId,
      amountCop: 120000,
      estimatedDays: 1,
      includedRevisions: 1,
      scopeDescription: 'Escenas listas',
      milestones: [{ title: 'Hito Único', amountCop: 120000, dueDate: '2026-12-01' }]
    });

    const contract = engine.acceptQuotationAndCreateContract(quote.id, req.clientId);
    const deliv = engine.submitDeliverable({
      contractId: contract.id,
      milestoneId: contract.milestones[0].id,
      title: 'Archivo de escena JSON',
      fileUrl: 'https://cdn.liveluxury.co/deliverables/scene.json'
    });

    const approved = engine.approveDeliverableAndReleaseMilestone(deliv.id, req.clientId);

    assert.equal(approved.deliverable.status, 'APPROVED');
    assert.equal(approved.milestone.status, 'APPROVED');
    assert.equal(approved.contract.status, 'COMPLETED');
    assert.equal(approved.contract.paymentStatus, 'RELEASED_SANDBOX');
  });

  it('15. Debe permitir emitir valoraciones verificadas en contratos terminados y gestionar arbitraje de disputas', () => {
    const engine = new CreatorServicesEngine();
    const req = engine.createProjectRequest({
      clientId: 'model_dani',
      clientType: 'MODEL',
      title: 'Soporte RNNoise',
      category: 'Configuración OBS',
      description: 'Audio',
      budgetCop: 100000,
      workMode: 'REMOTE'
    });

    const quote = engine.submitQuotation({
      requestId: req.id,
      providerId: 'prov_obs_pro_01',
      clientId: req.clientId,
      amountCop: 100000,
      estimatedDays: 1,
      includedRevisions: 1,
      scopeDescription: 'Audio perfecto',
      milestones: [{ title: 'Entrega', amountCop: 100000, dueDate: '2026-12-01' }]
    });

    const contract = engine.acceptQuotationAndCreateContract(quote.id, req.clientId);

    // Intentar calificar proyecto antes de completarse debe fallar
    assert.throws(() => {
      engine.submitVerifiedReview({
        contractId: contract.id,
        clientId: req.clientId,
        rating: 5,
        comment: 'Excelente servicio'
      });
    }, /Solo se pueden emitir valoraciones de proyectos completados/);

    // Abrir disputa
    const dispute = engine.openDispute({
      contractId: contract.id,
      openedBy: req.clientId,
      reason: 'Proveedor no asistió a la hora pactada',
      evidenceDescription: 'Capturas de chat'
    });
    assert.equal(dispute.status, 'OPEN');

    // Resolución de disputa por árbitro humano
    const resolved = engine.resolveDispute(dispute.id, {
      resolvedBy: 'admin_arbitrator_01',
      verdict: 'FULL_REFUND',
      refundAmountCop: 100000,
      explanation: 'Verificado incumplimiento de horario sin previo aviso'
    });
    assert.equal(resolved.status, 'RESOLVED');
    assert.equal(engine.getContract(contract.id)!.paymentStatus, 'REFUNDED_SANDBOX');

    // Studio Procurement
    const procOrder = engine.createProcurementOrder({
      studioId: 'studio_medellin_central',
      branchId: 'branch_poblado',
      managerId: 'mgr_carlos',
      category: 'Mantenimiento de equipos',
      description: 'Mantenimiento preventivo a 15 estaciones de streaming',
      estimatedCostCop: 2800000
    });
    assert.equal(procOrder.approvalStatus, 'PENDING_APPROVAL'); // > 2,000,000 requiere aprobación
  });
});
