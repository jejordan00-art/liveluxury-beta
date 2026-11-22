import crypto from 'node:crypto';

export interface PortfolioItem {
  id: string;
  title: string;
  category: string;
  mediaUrl: string;
  watermarkedUrl: string;
  description: string;
  tags: string[];
  isOriginalProtected: boolean;
  uploadedAt: string;
}

export interface ServicePackage {
  name: string;
  priceCop: number;
  deliveryDays: number;
  revisions: number;
  features: string[];
}

export interface ProviderProfile {
  id: string;
  userId: string;
  professionalName: string;
  accountType: 'FREELANCER' | 'AGENCY_STUDIO';
  country: string;
  languages: string[];
  categories: string[];
  experienceYears: number;
  description: string;
  hourlyRateCop: number;
  workMode: 'REMOTE' | 'ON_SITE' | 'HYBRID';
  verificationStatus: 'PENDING' | 'VERIFIED' | 'REJECTED';
  verificationBadge: {
    identityVerified: boolean;
    businessVerified: boolean;
    professionalLicenseVerified: boolean;
    academyCertified: boolean;
  };
  portfolio: PortfolioItem[];
  rating: number;
  reviewCount: number;
  isApproved: boolean;
  createdAt: string;
}

export interface ServiceListing {
  id: string;
  providerId: string;
  title: string;
  category: string;
  description: string;
  packages: {
    basic: ServicePackage;
    pro: ServicePackage;
    premium: ServicePackage;
  };
  status: 'DRAFT' | 'ACTIVE' | 'PAUSED' | 'ARCHIVED';
  createdAt: string;
}

export interface ProjectRequest {
  id: string;
  clientId: string;
  clientType: 'MODEL' | 'STUDIO';
  title: string;
  category: string;
  description: string;
  budgetCop: number;
  workMode: 'REMOTE' | 'ON_SITE';
  visibility: 'PUBLIC' | 'PRIVATE';
  invitedProviderIds: string[];
  status: 'OPEN' | 'ASSIGNED' | 'CANCELLED';
  createdAt: string;
}

export interface Quotation {
  id: string;
  requestId: string;
  providerId: string;
  clientId: string;
  amountCop: number;
  estimatedDays: number;
  includedRevisions: number;
  scopeDescription: string;
  milestones: { title: string; amountCop: number; dueDate: string }[];
  status: 'PROPOSED' | 'ACCEPTED' | 'REJECTED' | 'MODIFIED';
  createdAt: string;
}

export interface ProjectMilestone {
  id: string;
  title: string;
  amountCop: number;
  dueDate: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'DELIVERED' | 'APPROVED' | 'REJECTED';
  deliverableId?: string;
  approvedAt?: string;
}

export interface MarketplaceContract {
  id: string;
  quotationId: string;
  requestId: string;
  clientId: string;
  providerId: string;
  totalAmountCop: number;
  platformFeeCop: number;
  providerNetCop: number;
  milestones: ProjectMilestone[];
  digitalSignature: {
    clientSignedAt?: string;
    providerSignedAt?: string;
    contractHashSha256: string;
  };
  paymentStatus: 'AWAITING_PAYMENT' | 'FUNDS_HELD_SANDBOX' | 'RELEASED_SANDBOX' | 'REFUNDED_SANDBOX';
  status: 'CONTRACTED' | 'IN_PROGRESS' | 'IN_REVIEW' | 'COMPLETED' | 'CANCELLED' | 'DISPUTED';
  createdAt: string;
}

export interface DeliverableItem {
  id: string;
  contractId: string;
  milestoneId: string;
  title: string;
  fileUrl: string;
  watermarkedPreviewUrl: string;
  fileHash: string;
  status: 'SUBMITTED' | 'REVISION_REQUESTED' | 'APPROVED';
  clientNotes?: string;
  submittedAt: string;
}

export interface DisputeCase {
  id: string;
  contractId: string;
  openedBy: string;
  reason: string;
  evidenceDescription: string;
  status: 'OPEN' | 'IN_MEDIATION' | 'RESOLVED' | 'ESCALATED_HUMAN';
  resolution?: string;
  refundAmountCop?: number;
  createdAt: string;
}

export interface VerifiedReview {
  id: string;
  contractId: string;
  providerId: string;
  clientId: string;
  rating: number; // 1 to 5
  comment: string;
  createdAt: string;
}

export interface StudioProcurementOrder {
  id: string;
  studioId: string;
  branchId: string;
  managerId: string;
  category: string;
  description: string;
  estimatedCostCop: number;
  approvalStatus: 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED';
  assignedProviderId?: string;
  createdAt: string;
}

export const PROFESSIONAL_CATEGORIES = [
  'Fotografía profesional',
  'Edición fotográfica',
  'Revelado y procesamiento RAW',
  'Edición de video',
  'Diseño gráfico',
  'Miniaturas y contenido promocional',
  'Motion graphics',
  'Configuración OBS',
  'Soporte de streaming',
  'Iluminación profesional',
  'Configuración de cámaras',
  'Producción audiovisual',
  'Diseño web',
  'Programación de herramientas',
  'Traducción',
  'Subtítulos',
  'Redacción comercial',
  'SEO permitido',
  'Administración de comunidades',
  'Mantenimiento de equipos',
  'Soporte informático',
  'Consultoría empresarial',
  'Servicios contables prestados por profesionales habilitados',
  'Servicios jurídicos prestados por profesionales habilitados'
] as const;

export class CreatorServicesEngine {
  private providers: Map<string, ProviderProfile> = new Map();
  private services: Map<string, ServiceListing> = new Map();
  private requests: Map<string, ProjectRequest> = new Map();
  private quotations: Map<string, Quotation> = new Map();
  private contracts: Map<string, MarketplaceContract> = new Map();
  private deliverables: Map<string, DeliverableItem> = new Map();
  private disputes: Map<string, DisputeCase> = new Map();
  private reviews: Map<string, VerifiedReview> = new Map();
  private procurementOrders: Map<string, StudioProcurementOrder> = new Map();

  constructor() {
    this.seedInitialMarketplaceData();
  }

  private seedInitialMarketplaceData(): void {
    const seedProvider: ProviderProfile = {
      id: 'prov_obs_pro_01',
      userId: 'user_tech_expert',
      professionalName: 'David Streaming Tech & Audio LAB',
      accountType: 'FREELANCER',
      country: 'Colombia',
      languages: ['es', 'en'],
      categories: ['Configuración OBS', 'Soporte de streaming', 'Iluminación profesional'],
      experienceYears: 6,
      description: 'Especialista en optimización de bitrate, filtros de supresión de ruido RNNoise y configuración de cámaras Sony ZV-E10 para estudios y modelos top.',
      hourlyRateCop: 95000,
      workMode: 'REMOTE',
      verificationStatus: 'VERIFIED',
      verificationBadge: {
        identityVerified: true,
        businessVerified: true,
        professionalLicenseVerified: false,
        academyCertified: true
      },
      portfolio: [
        {
          id: 'port_01',
          title: 'Configuración Dual-PC Streaming OBS 1080p60 CBR',
          category: 'Configuración OBS',
          mediaUrl: 'https://cdn.liveluxury.co/portfolio/obs_setup_01.mp4',
          watermarkedUrl: 'https://cdn.liveluxury.co/portfolio/obs_setup_01_wm.png',
          description: 'Perfil de codificación NVENC AV1/H.264 optimizado sin caídas de cuadros.',
          tags: ['OBS', 'RNNoise', '60FPS'],
          isOriginalProtected: true,
          uploadedAt: new Date().toISOString()
        }
      ],
      rating: 4.9,
      reviewCount: 38,
      isApproved: true,
      createdAt: new Date().toISOString()
    };
    this.providers.set(seedProvider.id, seedProvider);

    const seedService: ServiceListing = {
      id: 'srv_obs_01',
      providerId: seedProvider.id,
      title: 'Auditoría y Calibración Completa de OBS Studio & Audio Cristalino',
      category: 'Configuración OBS',
      description: 'Optimización de escenas, bitrate dinámico, supresión de eco y ecualización de voz para modelos profesionales.',
      packages: {
        basic: {
          name: 'Calibración Rápida OBS',
          priceCop: 120000,
          deliveryDays: 1,
          revisions: 1,
          features: ['Ajuste de bitrate CBR', 'Resolución 1080p60', 'Filtro RNNoise básico']
        },
        pro: {
          name: 'Setup Integral Stream Pro',
          priceCop: 250000,
          deliveryDays: 2,
          revisions: 3,
          features: ['Escenas animadas', 'Cam2Cam y Plugins Chaturbate/Lovense', 'Audio dual VST3']
        },
        premium: {
          name: 'Estudio Broadcast Master',
          priceCop: 450000,
          deliveryDays: 3,
          revisions: 5,
          features: ['Iluminación DMX/Elgato', 'Configuración de 2 cámaras', 'Soporte prioritario 30 días']
        }
      },
      status: 'ACTIVE',
      createdAt: new Date().toISOString()
    };
    this.services.set(seedService.id, seedService);
  }

  // --- Provider Registration & Verification ---
  public registerProvider(data: {
    userId: string;
    professionalName: string;
    accountType: 'FREELANCER' | 'AGENCY_STUDIO';
    country: string;
    languages: string[];
    categories: string[];
    experienceYears: number;
    description: string;
    hourlyRateCop: number;
    workMode: 'REMOTE' | 'ON_SITE' | 'HYBRID';
    isAdult: boolean;
  }): { success: boolean; providerId?: string; error?: string } {
    if (!data.isAdult) {
      return { success: false, error: 'Se requiere ser mayor de edad (18+) para registrarse en el marketplace.' };
    }
    if (!data.professionalName || !data.categories || data.categories.length === 0) {
      return { success: false, error: 'Nombre profesional y al menos una categoría válida son requeridos.' };
    }

    // Verify allowed categories only
    for (const cat of data.categories) {
      if (!PROFESSIONAL_CATEGORIES.includes(cat as any)) {
        return { success: false, error: `La categoría "${cat}" no está permitida en el marketplace profesional.` };
      }
    }

    const providerId = `prov_${crypto.randomUUID()}`;
    const newProvider: ProviderProfile = {
      id: providerId,
      userId: data.userId,
      professionalName: data.professionalName,
      accountType: data.accountType,
      country: data.country || 'Colombia',
      languages: data.languages || ['es'],
      categories: data.categories,
      experienceYears: data.experienceYears || 1,
      description: data.description || '',
      hourlyRateCop: Math.max(0, data.hourlyRateCop || 50000),
      workMode: data.workMode || 'REMOTE',
      verificationStatus: 'PENDING',
      verificationBadge: {
        identityVerified: false,
        businessVerified: false,
        professionalLicenseVerified: false,
        academyCertified: false
      },
      portfolio: [],
      rating: 5.0,
      reviewCount: 0,
      isApproved: false,
      createdAt: new Date().toISOString()
    };

    this.providers.set(providerId, newProvider);
    return { success: true, providerId };
  }

  public verifyProvider(providerId: string, verifications: {
    identityVerified?: boolean;
    businessVerified?: boolean;
    professionalLicenseVerified?: boolean;
    academyCertified?: boolean;
    approveProvider?: boolean;
  }): ProviderProfile {
    const provider = this.providers.get(providerId);
    if (!provider) {
      throw new Error(`Proveedor ${providerId} no encontrado`);
    }

    if (verifications.identityVerified !== undefined) {
      provider.verificationBadge.identityVerified = verifications.identityVerified;
    }
    if (verifications.businessVerified !== undefined) {
      provider.verificationBadge.businessVerified = verifications.businessVerified;
    }
    if (verifications.professionalLicenseVerified !== undefined) {
      provider.verificationBadge.professionalLicenseVerified = verifications.professionalLicenseVerified;
    }
    if (verifications.academyCertified !== undefined) {
      provider.verificationBadge.academyCertified = verifications.academyCertified;
    }

    if (verifications.approveProvider) {
      provider.isApproved = true;
      provider.verificationStatus = 'VERIFIED';
    }

    return provider;
  }

  // --- Portfolio Management ---
  public addPortfolioItem(providerId: string, item: {
    title: string;
    category: string;
    mediaUrl: string;
    description: string;
    tags: string[];
  }): PortfolioItem {
    const provider = this.providers.get(providerId);
    if (!provider) {
      throw new Error(`Proveedor ${providerId} no encontrado`);
    }

    const newItem: PortfolioItem = {
      id: `port_${crypto.randomUUID()}`,
      title: item.title,
      category: item.category,
      mediaUrl: item.mediaUrl,
      watermarkedUrl: `${item.mediaUrl}?watermark=liveluxury_protected`,
      description: item.description,
      tags: item.tags || [],
      isOriginalProtected: true,
      uploadedAt: new Date().toISOString()
    };

    provider.portfolio.push(newItem);
    return newItem;
  }

  // --- Service Listings ---
  public createServiceListing(providerId: string, listingData: {
    title: string;
    category: string;
    description: string;
    packages: {
      basic: ServicePackage;
      pro: ServicePackage;
      premium: ServicePackage;
    };
  }): ServiceListing {
    const provider = this.providers.get(providerId);
    if (!provider || !provider.isApproved) {
      throw new Error('Solo los proveedores aprobados pueden publicar servicios.');
    }

    const listingId = `srv_${crypto.randomUUID()}`;
    const newListing: ServiceListing = {
      id: listingId,
      providerId,
      title: listingData.title,
      category: listingData.category,
      description: listingData.description,
      packages: listingData.packages,
      status: 'ACTIVE',
      createdAt: new Date().toISOString()
    };

    this.services.set(listingId, newListing);
    return newListing;
  }

  // --- Smart Search & AI Matching ---
  public searchServices(filters: {
    query?: string;
    category?: string;
    maxPriceCop?: number;
    workMode?: 'REMOTE' | 'ON_SITE' | 'HYBRID';
    minRating?: number;
    verifiedOnly?: boolean;
  }): ServiceListing[] {
    let results = Array.from(this.services.values()).filter(s => s.status === 'ACTIVE');

    if (filters.category) {
      results = results.filter(s => s.category.toLowerCase() === filters.category!.toLowerCase());
    }

    if (filters.query) {
      const q = filters.query.toLowerCase();
      results = results.filter(s =>
        s.title.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q)
      );
    }

    if (filters.maxPriceCop) {
      results = results.filter(s => s.packages.basic.priceCop <= filters.maxPriceCop!);
    }

    if (filters.verifiedOnly) {
      results = results.filter(s => {
        const prov = this.providers.get(s.providerId);
        return prov && prov.verificationStatus === 'VERIFIED';
      });
    }

    return results;
  }

  public aiMatchProfessional(requestDescription: string): {
    matchedCategory: string;
    recommendedProviders: {
      provider: ProviderProfile;
      matchScore: number;
      explanation: string;
    }[];
  } {
    const desc = requestDescription.toLowerCase();
    let matchedCategory = 'Configuración OBS';

    if (desc.includes('foto') || desc.includes('imagen') || desc.includes('sesion')) {
      matchedCategory = 'Fotografía profesional';
    } else if (desc.includes('video') || desc.includes('clip') || desc.includes('corte')) {
      matchedCategory = 'Edición de video';
    } else if (desc.includes('luz') || desc.includes('iluminacion') || desc.includes('foco')) {
      matchedCategory = 'Iluminación profesional';
    } else if (desc.includes('traduc') || desc.includes('ingles') || desc.includes('idioma')) {
      matchedCategory = 'Traducción';
    }

    const eligibleProviders = Array.from(this.providers.values())
      .filter(p => p.isApproved && p.categories.includes(matchedCategory));

    const recommendations = eligibleProviders.map(provider => {
      let score = 85;
      if (provider.verificationBadge.identityVerified) score += 5;
      if (provider.verificationBadge.academyCertified) score += 5;
      if (provider.rating >= 4.8) score += 5;

      return {
        provider,
        matchScore: Math.min(100, score),
        explanation: `Recomendado por su experiencia verificada en ${matchedCategory}, calificación de ${provider.rating}★ y portafolio auditado.`
      };
    });

    recommendations.sort((a, b) => b.matchScore - a.matchScore);

    return {
      matchedCategory,
      recommendedProviders: recommendations.slice(0, 5)
    };
  }

  // --- Project Requests & Quotations ---
  public createProjectRequest(data: {
    clientId: string;
    clientType: 'MODEL' | 'STUDIO';
    title: string;
    category: string;
    description: string;
    budgetCop: number;
    workMode: 'REMOTE' | 'ON_SITE';
    visibility?: 'PUBLIC' | 'PRIVATE';
    invitedProviderIds?: string[];
  }): ProjectRequest {
    const requestId = `req_${crypto.randomUUID()}`;
    const newRequest: ProjectRequest = {
      id: requestId,
      clientId: data.clientId,
      clientType: data.clientType,
      title: data.title,
      category: data.category,
      description: data.description,
      budgetCop: data.budgetCop,
      workMode: data.workMode,
      visibility: data.visibility || 'PUBLIC',
      invitedProviderIds: data.invitedProviderIds || [],
      status: 'OPEN',
      createdAt: new Date().toISOString()
    };

    this.requests.set(requestId, newRequest);
    return newRequest;
  }

  public submitQuotation(data: {
    requestId: string;
    providerId: string;
    clientId: string;
    amountCop: number;
    estimatedDays: number;
    includedRevisions: number;
    scopeDescription: string;
    milestones: { title: string; amountCop: number; dueDate: string }[];
  }): Quotation {
    const provider = this.providers.get(data.providerId);
    if (!provider || !provider.isApproved) {
      throw new Error('Solo proveedores aprobados pueden emitir cotizaciones.');
    }

    const quoteId = `quote_${crypto.randomUUID()}`;
    const newQuote: Quotation = {
      id: quoteId,
      requestId: data.requestId,
      providerId: data.providerId,
      clientId: data.clientId,
      amountCop: data.amountCop,
      estimatedDays: data.estimatedDays,
      includedRevisions: data.includedRevisions,
      scopeDescription: data.scopeDescription,
      milestones: data.milestones,
      status: 'PROPOSED',
      createdAt: new Date().toISOString()
    };

    this.quotations.set(quoteId, newQuote);
    return newQuote;
  }

  // --- Contracts & Digital Signatures ---
  public acceptQuotationAndCreateContract(quotationId: string, clientId: string): MarketplaceContract {
    const quotation = this.quotations.get(quotationId);
    if (!quotation) {
      throw new Error('Cotización no encontrada.');
    }
    if (quotation.clientId !== clientId) {
      throw new Error('No autorizado para aceptar esta cotización.');
    }

    quotation.status = 'ACCEPTED';

    const platformFeeRate = 0.10; // 10% platform service fee
    const platformFeeCop = Math.round(quotation.amountCop * platformFeeRate);
    const providerNetCop = quotation.amountCop - platformFeeCop;

    const contractId = `ct_${crypto.randomUUID()}`;
    const milestones: ProjectMilestone[] = quotation.milestones.map((m, index) => ({
      id: `m_${index + 1}_${crypto.randomUUID().slice(0, 6)}`,
      title: m.title,
      amountCop: m.amountCop,
      dueDate: m.dueDate,
      status: 'PENDING'
    }));

    const contractHash = crypto.createHash('sha256')
      .update(`${contractId}:${quotation.id}:${clientId}:${quotation.providerId}:${quotation.amountCop}`)
      .digest('hex');

    const contract: MarketplaceContract = {
      id: contractId,
      quotationId,
      requestId: quotation.requestId,
      clientId,
      providerId: quotation.providerId,
      totalAmountCop: quotation.amountCop,
      platformFeeCop,
      providerNetCop,
      milestones,
      digitalSignature: {
        clientSignedAt: new Date().toISOString(),
        contractHashSha256: contractHash
      },
      paymentStatus: 'FUNDS_HELD_SANDBOX', // Sandbox mode
      status: 'CONTRACTED',
      createdAt: new Date().toISOString()
    };

    this.contracts.set(contractId, contract);

    const req = this.requests.get(quotation.requestId);
    if (req) {
      req.status = 'ASSIGNED';
    }

    return contract;
  }

  // --- Deliverables & Revisions ---
  public submitDeliverable(data: {
    contractId: string;
    milestoneId: string;
    title: string;
    fileUrl: string;
  }): DeliverableItem {
    const contract = this.contracts.get(data.contractId);
    if (!contract) {
      throw new Error('Contrato no encontrado.');
    }

    const milestone = contract.milestones.find(m => m.id === data.milestoneId);
    if (!milestone) {
      throw new Error('Hito no encontrado en el contrato.');
    }

    const deliverableId = `deliv_${crypto.randomUUID()}`;
    const fileHash = crypto.createHash('sha256').update(data.fileUrl).digest('hex');

    const deliverable: DeliverableItem = {
      id: deliverableId,
      contractId: data.contractId,
      milestoneId: data.milestoneId,
      title: data.title,
      fileUrl: data.fileUrl,
      watermarkedPreviewUrl: `${data.fileUrl}?watermark=preview_draft`,
      fileHash,
      status: 'SUBMITTED',
      submittedAt: new Date().toISOString()
    };

    milestone.status = 'DELIVERED';
    milestone.deliverableId = deliverableId;
    contract.status = 'IN_REVIEW';

    this.deliverables.set(deliverableId, deliverable);
    return deliverable;
  }

  public approveDeliverableAndReleaseMilestone(deliverableId: string, clientId: string): {
    deliverable: DeliverableItem;
    milestone: ProjectMilestone;
    contract: MarketplaceContract;
  } {
    const deliverable = this.deliverables.get(deliverableId);
    if (!deliverable) {
      throw new Error('Entregable no encontrado.');
    }

    const contract = this.contracts.get(deliverable.contractId);
    if (!contract || contract.clientId !== clientId) {
      throw new Error('No autorizado para aprobar este entregable.');
    }

    const milestone = contract.milestones.find(m => m.id === deliverable.milestoneId);
    if (!milestone) {
      throw new Error('Hito correspondiente no encontrado.');
    }

    deliverable.status = 'APPROVED';
    milestone.status = 'APPROVED';
    milestone.approvedAt = new Date().toISOString();

    const allMilestonesApproved = contract.milestones.every(m => m.status === 'APPROVED');
    if (allMilestonesApproved) {
      contract.status = 'COMPLETED';
      contract.paymentStatus = 'RELEASED_SANDBOX';
    }

    return { deliverable, milestone, contract };
  }

  public requestRevision(deliverableId: string, clientId: string, notes: string): DeliverableItem {
    const deliverable = this.deliverables.get(deliverableId);
    if (!deliverable) {
      throw new Error('Entregable no encontrado.');
    }

    const contract = this.contracts.get(deliverable.contractId);
    if (!contract || contract.clientId !== clientId) {
      throw new Error('No autorizado para solicitar revisiones.');
    }

    deliverable.status = 'REVISION_REQUESTED';
    deliverable.clientNotes = notes;

    const milestone = contract.milestones.find(m => m.id === deliverable.milestoneId);
    if (milestone) {
      milestone.status = 'IN_PROGRESS';
    }

    return deliverable;
  }

  // --- Disputes & Human Arbitration ---
  public openDispute(data: {
    contractId: string;
    openedBy: string;
    reason: string;
    evidenceDescription: string;
  }): DisputeCase {
    const contract = this.contracts.get(data.contractId);
    if (!contract) {
      throw new Error('Contrato no encontrado.');
    }

    contract.status = 'DISPUTED';

    const disputeId = `disp_${crypto.randomUUID()}`;
    const dispute: DisputeCase = {
      id: disputeId,
      contractId: data.contractId,
      openedBy: data.openedBy,
      reason: data.reason,
      evidenceDescription: data.evidenceDescription,
      status: 'OPEN',
      createdAt: new Date().toISOString()
    };

    this.disputes.set(disputeId, dispute);
    return dispute;
  }

  public resolveDispute(disputeId: string, resolution: {
    resolvedBy: string;
    verdict: 'FULL_REFUND' | 'PARTIAL_REFUND' | 'RELEASE_TO_PROVIDER';
    refundAmountCop?: number;
    explanation: string;
  }): DisputeCase {
    const dispute = this.disputes.get(disputeId);
    if (!dispute) {
      throw new Error('Caso de disputa no encontrado.');
    }

    const contract = this.contracts.get(dispute.contractId);
    if (!contract) {
      throw new Error('Contrato en disputa no encontrado.');
    }

    dispute.status = 'RESOLVED';
    dispute.resolution = `${resolution.verdict}: ${resolution.explanation} (Arbitrado por ${resolution.resolvedBy})`;
    dispute.refundAmountCop = resolution.refundAmountCop || 0;

    if (resolution.verdict === 'FULL_REFUND' || resolution.verdict === 'PARTIAL_REFUND') {
      contract.paymentStatus = 'REFUNDED_SANDBOX';
      contract.status = 'CANCELLED';
    } else {
      contract.paymentStatus = 'RELEASED_SANDBOX';
      contract.status = 'COMPLETED';
    }

    return dispute;
  }

  // --- Verified Reviews ---
  public submitVerifiedReview(data: {
    contractId: string;
    clientId: string;
    rating: number;
    comment: string;
  }): VerifiedReview {
    const contract = this.contracts.get(data.contractId);
    if (!contract) {
      throw new Error('Contrato no encontrado.');
    }
    if (contract.status !== 'COMPLETED') {
      throw new Error('Solo se pueden emitir valoraciones de proyectos completados.');
    }
    if (contract.clientId !== data.clientId) {
      throw new Error('Solo el cliente contratante puede calificar este proyecto.');
    }

    const reviewId = `rev_${crypto.randomUUID()}`;
    const review: VerifiedReview = {
      id: reviewId,
      contractId: data.contractId,
      providerId: contract.providerId,
      clientId: data.clientId,
      rating: Math.max(1, Math.min(5, data.rating)),
      comment: data.comment,
      createdAt: new Date().toISOString()
    };

    this.reviews.set(reviewId, review);

    // Update provider rating
    const provider = this.providers.get(contract.providerId);
    if (provider) {
      const allProviderReviews = Array.from(this.reviews.values())
        .filter(r => r.providerId === contract.providerId);
      const totalScore = allProviderReviews.reduce((sum, r) => sum + r.rating, 0);
      provider.rating = Math.round((totalScore / allProviderReviews.length) * 10) / 10;
      provider.reviewCount = allProviderReviews.length;
    }

    return review;
  }

  // --- Studio Procurement ---
  public createProcurementOrder(data: {
    studioId: string;
    branchId: string;
    managerId: string;
    category: string;
    description: string;
    estimatedCostCop: number;
  }): StudioProcurementOrder {
    const orderId = `proc_${crypto.randomUUID()}`;
    const order: StudioProcurementOrder = {
      id: orderId,
      studioId: data.studioId,
      branchId: data.branchId,
      managerId: data.managerId,
      category: data.category,
      description: data.description,
      estimatedCostCop: data.estimatedCostCop,
      approvalStatus: data.estimatedCostCop > 2000000 ? 'PENDING_APPROVAL' : 'APPROVED',
      createdAt: new Date().toISOString()
    };

    this.procurementOrders.set(orderId, order);
    return order;
  }

  // --- Getters for UI and Dashboard ---
  public getMarketplaceOverview(): {
    totalProviders: number;
    totalServices: number;
    totalContracts: number;
    totalCompletedProjects: number;
    totalCategories: number;
    categories: readonly string[];
  } {
    const totalCompleted = Array.from(this.contracts.values())
      .filter(c => c.status === 'COMPLETED').length;

    return {
      totalProviders: this.providers.size,
      totalServices: this.services.size,
      totalContracts: this.contracts.size,
      totalCompletedProjects: totalCompleted,
      totalCategories: PROFESSIONAL_CATEGORIES.length,
      categories: PROFESSIONAL_CATEGORIES
    };
  }

  public getProvider(providerId: string): ProviderProfile | undefined {
    return this.providers.get(providerId);
  }

  public getAllProviders(): ProviderProfile[] {
    return Array.from(this.providers.values());
  }

  public getContract(contractId: string): MarketplaceContract | undefined {
    return this.contracts.get(contractId);
  }
}

export const creatorServicesEngine = new CreatorServicesEngine();

