/**
 * apps/api/src/compliance/model-studio-governance.ts
 * Sistema independiente de registro, doble verificación de identidad, múltiples personas,
 * gestión de estudios, vinculación consentida, vencimientos, retiros y seguridad documental.
 */

import { createCipheriv, createDecipheriv, createHmac, randomBytes, randomUUID } from 'node:crypto';

export type VerificationState =
  | 'PENDING'
  | 'IN_REVIEW'
  | 'VERIFIED'
  | 'REJECTED'
  | 'EXPIRED'
  | 'REQUIRES_REVIEW'
  | 'SUSPENDED';

export type DocumentType =
  | 'PASSPORT'
  | 'CITIZENSHIP_ID'
  | 'FOREIGN_NATIONAL_ID'
  | 'DRIVER_LICENSE'
  | 'RESIDENCE_PERMIT'
  | 'OTHER_OFFICIAL';

export type LifecycleDisposition = 'ACTIVE' | 'SUSPENDED' | 'UNLINKED' | 'DEACTIVATED' | 'RETAINED_FOR_COMPLIANCE';

export interface ProtectedDocumentRecord {
  documentId: string;
  ownerType: 'MODEL_PERSON' | 'STUDIO_REP' | 'STUDIO_ORG';
  ownerId: string;
  documentType: DocumentType | 'CORPORATE_REGISTRATION' | 'TAX_CERTIFICATE';
  issuingCountry: string;
  maskedNumber: string;
  numberHmac: string;
  encryptedPayload: string;
  issuedAt: string;
  expiresAt: string | null;
  uploadedAt: string;
  reviewStatus: VerificationState;
  verificationResult: string;
  providerConnected: boolean;
  retentionUntil: string;
  securelyScrubbed: boolean;
}

export interface VerificationHistoryEntry {
  at: string;
  actorId: string;
  actorRole: string;
  stage: 'DOCUMENT' | 'PERSONAL_IDENTITY' | 'REPRESENTATIVE' | 'ORGANIZATION' | 'EXPIRATION' | 'ADMIN_ACTION';
  fromState: VerificationState;
  toState: VerificationState;
  note: string;
}

export interface ModelPersonRecord {
  personId: string;
  modelAccountId: string;
  boundUserId: string;
  fullName: string;
  dob: string;
  residenceCountry: string;
  email: string;
  phone: string;
  authorizedPhotoUrl: string;
  consentAccepted: boolean;
  document: ProtectedDocumentRecord;
  documentVerification: VerificationState;
  personalIdentityVerification: VerificationState;
  authorizationStatus: VerificationState;
  lifecycleState: LifecycleDisposition;
  verificationHistory: VerificationHistoryEntry[];
}

export interface ModelAccountRecord {
  modelAccountId: string;
  ownerUserId: string;
  displayName: string;
  lifecycleState: LifecycleDisposition;
  pendingBalanceCents: number;
  persons: ModelPersonRecord[];
  createdAt: string;
}

export interface StudioAccountRecord {
  studioId: string;
  ownerUserId: string;
  commercialName: string;
  legalName: string;
  country: string;
  address: string;
  corporateEmail: string;
  phone: string;
  taxIdMasked: string;
  representativeName: string;
  representativeUserId: string;
  representativeDocument: ProtectedDocumentRecord;
  organizationDocument: ProtectedDocumentRecord;
  representativeVerification: VerificationState;
  organizationVerification: VerificationState;
  lifecycleState: LifecycleDisposition;
  history: VerificationHistoryEntry[];
  createdAt: string;
}

export interface StudioModelLinkRecord {
  linkId: string;
  studioId: string;
  modelAccountId: string;
  status: 'INVITED' | 'ACTIVE' | 'REJECTED' | 'UNLINKED';
  invitedAt: string;
  respondedAt: string | null;
  unlinkedAt: string | null;
  modelConsentConfirmed: boolean;
  history: Array<{ at: string; event: string; actorId: string }>;
}

export interface WithdrawalRequestRecord {
  requestId: string;
  targetType: 'MODEL' | 'STUDIO';
  targetId: string;
  actorUserId: string;
  identityConfirmed: boolean;
  consentConfirmed: boolean;
  pendingOperationsReviewed: boolean;
  pendingBalanceCents: number;
  status: 'PENDING_REVIEW' | 'COMPLETED';
  disposition: LifecycleDisposition;
  createdAt: string;
  completedAt: string | null;
}

export interface DocumentAccessAuditEntry {
  at: string;
  documentId: string;
  actorUserId: string;
  actorRole: string;
  action: 'UPLOAD' | 'TEMP_URL_ISSUED' | 'VIEW' | 'SCRUB';
  allowed: boolean;
  reason: string;
}

export class GovernanceError extends Error {
  public readonly status: number;
  public readonly code: string;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export class ModelStudioGovernanceService {
  private readonly encryptionKey: Buffer;
  private readonly hmacSecret: string;
  private readonly providerConnected: boolean;

  private readonly models = new Map<string, ModelAccountRecord>();
  private readonly studios = new Map<string, StudioAccountRecord>();
  private readonly links = new Map<string, StudioModelLinkRecord>();
  private readonly withdrawals = new Map<string, WithdrawalRequestRecord>();
  private readonly notifications = new Map<string, Array<{ at: string; message: string }>>();
  private readonly docAuditLog: DocumentAccessAuditEntry[] = [];
  private readonly adminAuditLog: Array<{ at: string; actorId: string; action: string; targetId: string; detail: string }> = [];

  constructor(options: { secret?: string; providerConnected?: boolean } = {}) {
    const rawSecret = options.secret || process.env.APP_SECRET || 'sandbox_governance_key_min_32_bytes_len';
    this.hmacSecret = rawSecret;
    this.encryptionKey = createHmac('sha256', rawSecret).update('doc-aes-256-gcm').digest();
    this.providerConnected = options.providerConnected ?? false;
  }

  private calculateAgeYears(dobIso: string, now = new Date()): number {
    const dob = new Date(dobIso);
    if (Number.isNaN(dob.getTime())) throw new GovernanceError(400, 'INVALID_DOB', 'Fecha de nacimiento inválida.');
    let age = now.getUTCFullYear() - dob.getUTCFullYear();
    const m = now.getUTCMonth() - dob.getUTCMonth();
    if (m < 0 || (m === 0 && now.getUTCDate() < dob.getUTCDate())) age -= 1;
    return age;
  }

  private maskDocNumber(raw: string): string {
    const clean = raw.trim();
    if (clean.length <= 4) return '****';
    return `${'*'.repeat(clean.length - 4)}${clean.slice(-4)}`;
  }

  private encryptSensitive(plainText: string): string {
    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', this.encryptionKey, iv);
    const enc = Buffer.concat([cipher.update(plainText, 'utf8'), cipher.final()]);
    const tag = cipher.getAuthTag();
    return `${iv.toString('hex')}:${tag.toString('hex')}:${enc.toString('hex')}`;
  }

  private decryptSensitive(payload: string): string {
    const [ivHex, tagHex, encHex] = payload.split(':');
    const decipher = createDecipheriv('aes-256-gcm', this.encryptionKey, Buffer.from(ivHex, 'hex'));
    decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
    return Buffer.concat([decipher.update(Buffer.from(encHex, 'hex')), decipher.final()]).toString('utf8');
  }

  private createProtectedDocument(input: {
    ownerType: ProtectedDocumentRecord['ownerType'];
    ownerId: string;
    documentType: ProtectedDocumentRecord['documentType'];
    issuingCountry: string;
    documentNumber: string;
    issuedAt?: string;
    expiresAt?: string | null;
  }): ProtectedDocumentRecord {
    const nowIso = new Date().toISOString();
    const retention = new Date(Date.now() + 5 * 365 * 86400 * 1000).toISOString();
    return {
      documentId: `doc-${randomUUID()}`,
      ownerType: input.ownerType,
      ownerId: input.ownerId,
      documentType: input.documentType,
      issuingCountry: input.issuingCountry.toUpperCase(),
      maskedNumber: this.maskDocNumber(input.documentNumber),
      numberHmac: createHmac('sha256', this.hmacSecret).update(input.documentNumber.trim()).digest('hex'),
      encryptedPayload: this.encryptSensitive(input.documentNumber.trim()),
      issuedAt: input.issuedAt || nowIso.slice(0, 10),
      expiresAt: input.expiresAt === undefined ? null : input.expiresAt,
      uploadedAt: nowIso,
      reviewStatus: 'PENDING',
      verificationResult: this.providerConnected ? 'QUEUED_FOR_PROVIDER' : 'PROVIDER_BLOCKED_OR_PENDING',
      providerConnected: this.providerConnected,
      retentionUntil: retention,
      securelyScrubbed: false,
    };
  }

  private pushNotification(targetId: string, message: string): void {
    const list = this.notifications.get(targetId) || [];
    list.push({ at: new Date().toISOString(), message });
    this.notifications.set(targetId, list);
  }

  public getNotifications(targetId: string) {
    return [...(this.notifications.get(targetId) || [])];
  }

  // 1. REGISTRO DE MODELOS Y MÚLTIPLES PERSONAS
  public registerModelAccount(input: {
    ownerUserId: string;
    fullName: string;
    dob: string;
    residenceCountry: string;
    issuingCountry: string;
    documentType: DocumentType;
    documentNumber: string;
    email: string;
    phone: string;
    profilePhotoUrl: string;
    issuedAt?: string;
    expiresAt?: string | null;
    consentAccepted: boolean;
  }): ModelAccountRecord {
    if (this.calculateAgeYears(input.dob) < 18) {
      throw new GovernanceError(403, 'UNDERAGE_FORBIDDEN', 'Solo mayores de 18 años pueden registrarse como modelo.');
    }
    if (!input.consentAccepted) {
      throw new GovernanceError(400, 'CONSENT_REQUIRED', 'El consentimiento individual es obligatorio.');
    }
    const modelAccountId = `mdl-${randomUUID()}`;
    const personId = `per-${randomUUID()}`;
    const doc = this.createProtectedDocument({
      ownerType: 'MODEL_PERSON',
      ownerId: personId,
      documentType: input.documentType,
      issuingCountry: input.issuingCountry,
      documentNumber: input.documentNumber,
      issuedAt: input.issuedAt,
      expiresAt: input.expiresAt ?? null,
    });

    const person: ModelPersonRecord = {
      personId,
      modelAccountId,
      boundUserId: input.ownerUserId,
      fullName: input.fullName.trim(),
      dob: input.dob,
      residenceCountry: input.residenceCountry.toUpperCase(),
      email: input.email.trim().toLowerCase(),
      phone: input.phone.trim(),
      authorizedPhotoUrl: input.profilePhotoUrl,
      consentAccepted: true,
      document: doc,
      documentVerification: 'PENDING',
      personalIdentityVerification: 'PENDING',
      authorizationStatus: 'PENDING',
      lifecycleState: 'ACTIVE',
      verificationHistory: [],
    };

    const account: ModelAccountRecord = {
      modelAccountId,
      ownerUserId: input.ownerUserId,
      displayName: input.fullName.trim(),
      lifecycleState: 'ACTIVE',
      pendingBalanceCents: 0,
      persons: [person],
      createdAt: new Date().toISOString(),
    };
    this.models.set(modelAccountId, account);
    this.docAuditLog.push({
      at: new Date().toISOString(),
      documentId: doc.documentId,
      actorUserId: input.ownerUserId,
      actorRole: 'MODEL',
      action: 'UPLOAD',
      allowed: true,
      reason: 'MODEL_PRIMARY_DOC_UPLOADED',
    });
    return account;
  }

  public addPersonToModelAccount(
    modelAccountId: string,
    actorUserId: string,
    input: {
      boundUserId: string;
      fullName: string;
      dob: string;
      residenceCountry: string;
      issuingCountry: string;
      documentType: DocumentType;
      documentNumber: string;
      email: string;
      phone: string;
      profilePhotoUrl: string;
      issuedAt?: string;
      expiresAt?: string | null;
      consentAccepted: boolean;
    },
  ): ModelPersonRecord {
    const account = this.models.get(modelAccountId);
    if (!account) throw new GovernanceError(404, 'MODEL_NOT_FOUND', 'Cuenta de modelo no encontrada.');
    if (account.ownerUserId !== actorUserId) {
      throw new GovernanceError(403, 'FORBIDDEN_MODEL_ACCOUNT', 'No autorizado para añadir personas a esta cuenta.');
    }
    if (this.calculateAgeYears(input.dob) < 18) {
      throw new GovernanceError(403, 'UNDERAGE_FORBIDDEN', 'Cada persona adicional debe ser mayor de 18 años.');
    }
    if (!input.consentAccepted) {
      throw new GovernanceError(400, 'CONSENT_REQUIRED', 'Cada persona adicional requiere consentimiento individual.');
    }

    const personId = `per-${randomUUID()}`;
    const doc = this.createProtectedDocument({
      ownerType: 'MODEL_PERSON',
      ownerId: personId,
      documentType: input.documentType,
      issuingCountry: input.issuingCountry,
      documentNumber: input.documentNumber,
      issuedAt: input.issuedAt,
      expiresAt: input.expiresAt ?? null,
    });

    // La verificación de la primera persona NO valida automáticamente a las demás
    const person: ModelPersonRecord = {
      personId,
      modelAccountId,
      boundUserId: input.boundUserId,
      fullName: input.fullName.trim(),
      dob: input.dob,
      residenceCountry: input.residenceCountry.toUpperCase(),
      email: input.email.trim().toLowerCase(),
      phone: input.phone.trim(),
      authorizedPhotoUrl: input.profilePhotoUrl,
      consentAccepted: true,
      document: doc,
      documentVerification: 'PENDING',
      personalIdentityVerification: 'PENDING',
      authorizationStatus: 'PENDING',
      lifecycleState: 'ACTIVE',
      verificationHistory: [],
    };
    account.persons.push(person);
    return person;
  }

  private recomputePersonAuthorization(person: ModelPersonRecord): void {
    if (person.lifecycleState !== 'ACTIVE') {
      person.authorizationStatus = 'SUSPENDED';
      return;
    }
    if (person.documentVerification === 'EXPIRED') {
      person.authorizationStatus = 'EXPIRED';
      return;
    }
    if (person.documentVerification === 'SUSPENDED' || person.personalIdentityVerification === 'SUSPENDED') {
      person.authorizationStatus = 'SUSPENDED';
      return;
    }
    if (person.documentVerification === 'REJECTED' || person.personalIdentityVerification === 'REJECTED') {
      person.authorizationStatus = 'REJECTED';
      return;
    }
    if (person.documentVerification === 'VERIFIED' && person.personalIdentityVerification === 'VERIFIED') {
      person.authorizationStatus = 'VERIFIED';
      return;
    }
    if (person.documentVerification === 'REQUIRES_REVIEW' || person.personalIdentityVerification === 'REQUIRES_REVIEW') {
      person.authorizationStatus = 'REQUIRES_REVIEW';
      return;
    }
    if (person.documentVerification === 'IN_REVIEW' || person.personalIdentityVerification === 'IN_REVIEW') {
      person.authorizationStatus = 'IN_REVIEW';
      return;
    }
    person.authorizationStatus = 'PENDING';
  }

  // 2 & 13. DOBLE VERIFICACIÓN Y REVISIÓN ADMINISTRATIVA (NUNCA AUTO-APROBACIÓN)
  public adminReviewModelPerson(input: {
    actorUserId: string;
    actorRole: string;
    modelAccountId: string;
    personId: string;
    stage: 'DOCUMENT' | 'PERSONAL_IDENTITY';
    decision: VerificationState;
    note: string;
  }): ModelPersonRecord {
    const role = input.actorRole.toUpperCase();
    if (role !== 'ADMIN' && role !== 'SUPER_ADMIN') {
      throw new GovernanceError(403, 'SELF_APPROVAL_OR_ROLE_FORBIDDEN', 'Solo ADMIN o SUPER_ADMIN pueden aprobar o dictaminar verificaciones.');
    }
    const account = this.models.get(input.modelAccountId);
    if (!account) throw new GovernanceError(404, 'MODEL_NOT_FOUND', 'Cuenta de modelo no encontrada.');
    const person = account.persons.find((p) => p.personId === input.personId);
    if (!person) throw new GovernanceError(404, 'PERSON_NOT_FOUND', 'Persona no encontrada en la cuenta.');

    const fromState = input.stage === 'DOCUMENT' ? person.documentVerification : person.personalIdentityVerification;
    if (input.stage === 'DOCUMENT') {
      person.documentVerification = input.decision;
      person.document.reviewStatus = input.decision;
      person.document.verificationResult = input.note;
    } else {
      person.personalIdentityVerification = input.decision;
    }
    this.recomputePersonAuthorization(person);

    person.verificationHistory.push({
      at: new Date().toISOString(),
      actorId: input.actorUserId,
      actorRole: role,
      stage: input.stage,
      fromState,
      toState: input.decision,
      note: input.note,
    });
    this.adminAuditLog.push({
      at: new Date().toISOString(),
      actorId: input.actorUserId,
      action: `MODEL_${input.stage}_${input.decision}`,
      targetId: person.personId,
      detail: input.note,
    });
    return person;
  }

  public assertBroadcastAuthorized(input: {
    actorUserId: string;
    actorRole: string;
    modelAccountId: string;
    personId: string;
    now?: Date;
  }): { allowed: true; person: ModelPersonRecord } {
    const role = input.actorRole.toUpperCase();
    if (role === 'STUDIO') {
      throw new GovernanceError(403, 'STUDIO_CANNOT_BROADCAST', 'Una cuenta de ESTUDIO nunca puede transmitir ni usar identidad de modelo.');
    }
    const account = this.models.get(input.modelAccountId);
    if (!account || account.lifecycleState !== 'ACTIVE') {
      throw new GovernanceError(403, 'MODEL_ACCOUNT_INACTIVE', 'Cuenta de modelo inactiva o retirada.');
    }
    const person = account.persons.find((p) => p.personId === input.personId);
    if (!person) throw new GovernanceError(404, 'PERSON_NOT_FOUND', 'Persona no encontrada.');
    if (person.boundUserId !== input.actorUserId) {
      throw new GovernanceError(403, 'IDENTITY_SPOOFING_FORBIDDEN', 'No puede transmitir utilizando la identidad de otra persona.');
    }
    if (person.document.expiresAt && new Date(person.document.expiresAt).getTime() <= (input.now ?? new Date()).getTime()) {
      person.documentVerification = 'EXPIRED';
      person.document.reviewStatus = 'EXPIRED';
      this.recomputePersonAuthorization(person);
      throw new GovernanceError(403, 'DOCUMENT_EXPIRED', 'Documento obligatorio vencido. Renovación requerida.');
    }
    if (person.documentVerification !== 'VERIFIED' || person.personalIdentityVerification !== 'VERIFIED' || person.authorizationStatus !== 'VERIFIED') {
      throw new GovernanceError(
        403,
        'DOUBLE_VERIFICATION_REQUIRED',
        `Transmisión bloqueada: documento=${person.documentVerification}, identidad=${person.personalIdentityVerification}.`,
      );
    }
    return { allowed: true, person };
  }

  // 4 & 5. REGISTRO Y DOBLE VERIFICACIÓN DE ESTUDIOS
  public registerStudioAccount(input: {
    ownerUserId: string;
    commercialName: string;
    legalName: string;
    country: string;
    address: string;
    corporateEmail: string;
    phone: string;
    taxId: string;
    representativeName: string;
    representativeDocumentType: DocumentType;
    representativeDocumentNumber: string;
    representativeIssuingCountry: string;
    representativeExpiresAt?: string | null;
    organizationDocumentNumber: string;
  }): StudioAccountRecord {
    const studioId = `std-${randomUUID()}`;
    const repDoc = this.createProtectedDocument({
      ownerType: 'STUDIO_REP',
      ownerId: input.ownerUserId,
      documentType: input.representativeDocumentType,
      issuingCountry: input.representativeIssuingCountry,
      documentNumber: input.representativeDocumentNumber,
      expiresAt: input.representativeExpiresAt ?? null,
    });
    const orgDoc = this.createProtectedDocument({
      ownerType: 'STUDIO_ORG',
      ownerId: studioId,
      documentType: 'CORPORATE_REGISTRATION',
      issuingCountry: input.country,
      documentNumber: input.organizationDocumentNumber,
      expiresAt: null,
    });

    const studio: StudioAccountRecord = {
      studioId,
      ownerUserId: input.ownerUserId,
      commercialName: input.commercialName.trim(),
      legalName: input.legalName.trim(),
      country: input.country.toUpperCase(),
      address: input.address.trim(),
      corporateEmail: input.corporateEmail.trim().toLowerCase(),
      phone: input.phone.trim(),
      taxIdMasked: this.maskDocNumber(input.taxId),
      representativeName: input.representativeName.trim(),
      representativeUserId: input.ownerUserId,
      representativeDocument: repDoc,
      organizationDocument: orgDoc,
      representativeVerification: 'PENDING',
      organizationVerification: 'PENDING',
      lifecycleState: 'ACTIVE',
      history: [],
      createdAt: new Date().toISOString(),
    };
    this.studios.set(studioId, studio);
    return studio;
  }

  public adminReviewStudio(input: {
    actorUserId: string;
    actorRole: string;
    studioId: string;
    stage: 'REPRESENTATIVE' | 'ORGANIZATION';
    decision: VerificationState;
    note: string;
  }): StudioAccountRecord {
    const role = input.actorRole.toUpperCase();
    if (role !== 'ADMIN' && role !== 'SUPER_ADMIN') {
      throw new GovernanceError(403, 'SELF_APPROVAL_OR_ROLE_FORBIDDEN', 'Solo ADMIN o SUPER_ADMIN pueden aprobar estudios.');
    }
    const studio = this.studios.get(input.studioId);
    if (!studio) throw new GovernanceError(404, 'STUDIO_NOT_FOUND', 'Estudio no encontrado.');
    const fromState = input.stage === 'REPRESENTATIVE' ? studio.representativeVerification : studio.organizationVerification;
    if (input.stage === 'REPRESENTATIVE') {
      studio.representativeVerification = input.decision;
      studio.representativeDocument.reviewStatus = input.decision;
    } else {
      studio.organizationVerification = input.decision;
      studio.organizationDocument.reviewStatus = input.decision;
    }
    studio.history.push({
      at: new Date().toISOString(),
      actorId: input.actorUserId,
      actorRole: role,
      stage: input.stage,
      fromState,
      toState: input.decision,
      note: input.note,
    });
    this.adminAuditLog.push({
      at: new Date().toISOString(),
      actorId: input.actorUserId,
      action: `STUDIO_${input.stage}_${input.decision}`,
      targetId: studio.studioId,
      detail: input.note,
    });
    return studio;
  }

  // 8. VINCULACIÓN CONSENTIDA MODELO <-> ESTUDIO
  public inviteModelToStudio(studioId: string, actorUserId: string, modelAccountId: string): StudioModelLinkRecord {
    const studio = this.studios.get(studioId);
    if (!studio) throw new GovernanceError(404, 'STUDIO_NOT_FOUND', 'Estudio no encontrado.');
    if (studio.ownerUserId !== actorUserId) {
      throw new GovernanceError(403, 'FORBIDDEN_STUDIO', 'Solo el estudio titular puede emitir invitaciones.');
    }
    if (!this.models.has(modelAccountId)) {
      throw new GovernanceError(404, 'MODEL_NOT_FOUND', 'Cuenta de modelo no encontrada.');
    }
    const linkId = `lnk-${randomUUID()}`;
    const now = new Date().toISOString();
    const link: StudioModelLinkRecord = {
      linkId,
      studioId,
      modelAccountId,
      status: 'INVITED',
      invitedAt: now,
      respondedAt: null,
      unlinkedAt: null,
      modelConsentConfirmed: false,
      history: [{ at: now, event: 'INVITED_BY_STUDIO', actorId: actorUserId }],
    };
    this.links.set(linkId, link);
    this.pushNotification(modelAccountId, `Invitación de vinculación recibida de ${studio.commercialName}`);
    return link;
  }

  public respondToStudioInvitation(linkId: string, actorUserId: string, accept: boolean): StudioModelLinkRecord {
    const link = this.links.get(linkId);
    if (!link) throw new GovernanceError(404, 'LINK_NOT_FOUND', 'Invitación no encontrada.');
    const model = this.models.get(link.modelAccountId);
    if (!model || model.ownerUserId !== actorUserId) {
      throw new GovernanceError(403, 'FORBIDDEN_INVITATION_RESPONSE', 'Solo la modelo titular puede aceptar o rechazar.');
    }
    if (link.status !== 'INVITED') {
      throw new GovernanceError(400, 'INVITATION_ALREADY_RESOLVED', 'La invitación ya fue respondida.');
    }
    const now = new Date().toISOString();
    link.respondedAt = now;
    link.modelConsentConfirmed = accept;
    link.status = accept ? 'ACTIVE' : 'REJECTED';
    link.history.push({ at: now, event: accept ? 'ACCEPTED_BY_MODEL' : 'REJECTED_BY_MODEL', actorId: actorUserId });
    return link;
  }

  public unlinkModelFromStudio(linkId: string, actorUserId: string, actorRole: string): StudioModelLinkRecord {
    const link = this.links.get(linkId);
    if (!link) throw new GovernanceError(404, 'LINK_NOT_FOUND', 'Vinculación no encontrada.');
    const model = this.models.get(link.modelAccountId);
    const studio = this.studios.get(link.studioId);
    const isAdmin = ['ADMIN', 'SUPER_ADMIN'].includes(actorRole.toUpperCase());
    if (!isAdmin && model?.ownerUserId !== actorUserId && studio?.ownerUserId !== actorUserId) {
      throw new GovernanceError(403, 'FORBIDDEN_UNLINK', 'No autorizado para desvincular.');
    }
    const now = new Date().toISOString();
    link.status = 'UNLINKED';
    link.unlinkedAt = now;
    link.history.push({ at: now, event: 'UNLINKED', actorId: actorUserId });
    return link;
  }

  // 7. PANEL DEL ESTUDIO (SOLO MODELOS VINCULADAS, SIN DOCUMENTOS SENSIBLES COMPLETOS)
  public getStudioDashboard(studioId: string, actorUserId: string, actorRole: string, statusFilter?: string) {
    const studio = this.studios.get(studioId);
    if (!studio) throw new GovernanceError(404, 'STUDIO_NOT_FOUND', 'Estudio no encontrado.');
    const isAdmin = ['ADMIN', 'SUPER_ADMIN'].includes(actorRole.toUpperCase());
    if (!isAdmin && studio.ownerUserId !== actorUserId) {
      throw new GovernanceError(403, 'CROSS_STUDIO_FORBIDDEN', 'No puede consultar modelos de otros estudios.');
    }

    const linked = Array.from(this.links.values()).filter((l) => l.studioId === studioId && l.status === 'ACTIVE');
    const models = linked
      .map((link) => {
        const m = this.models.get(link.modelAccountId);
        if (!m) return null;
        const primary = m.persons[0];
        const expiredAlerts = m.persons.filter((p) => p.documentVerification === 'EXPIRED').length;
        return {
          modelAccountId: m.modelAccountId,
          modelName: m.displayName,
          authorizedPhotoUrl: primary?.authorizedPhotoUrl || null,
          verificationStatus: primary?.authorizationStatus || 'PENDING',
          linkStatus: link.status,
          activityStatus: m.lifecycleState,
          canBroadcast: primary?.authorizationStatus === 'VERIFIED' && m.lifecycleState === 'ACTIVE',
          expiredDocumentAlerts: expiredAlerts,
          linkedAt: link.respondedAt || link.invitedAt,
          // Nunca expone documentos de identidad completos ni payload cifrado
        };
      })
      .filter((item): item is NonNullable<typeof item> => Boolean(item))
      .filter((item) => (!statusFilter ? true : item.verificationStatus === statusFilter));

    return {
      studioId: studio.studioId,
      commercialName: studio.commercialName,
      representativeVerification: studio.representativeVerification,
      organizationVerification: studio.organizationVerification,
      canBroadcast: false,
      models,
    };
  }

  // 11. VENCIMIENTOS
  public scanAndExpireDocuments(now = new Date()): { expiredDocumentIds: string[] } {
    const expiredDocumentIds: string[] = [];
    for (const model of this.models.values()) {
      for (const person of model.persons) {
        if (person.document.expiresAt && new Date(person.document.expiresAt).getTime() <= now.getTime()) {
          if (person.documentVerification !== 'EXPIRED') {
            const prev = person.documentVerification;
            person.documentVerification = 'EXPIRED';
            person.document.reviewStatus = 'EXPIRED';
            this.recomputePersonAuthorization(person);
            person.verificationHistory.push({
              at: now.toISOString(),
              actorId: 'SYSTEM_EXPIRATION_SCANNER',
              actorRole: 'SYSTEM',
              stage: 'EXPIRATION',
              fromState: prev,
              toState: 'EXPIRED',
              note: 'Documento vencido automáticamente; renovación solicitada.',
            });
            this.pushNotification(model.modelAccountId, `Documento vencido para ${person.fullName}. Renovación requerida.`);
            expiredDocumentIds.push(person.document.documentId);
          }
        }
      }
    }
    return { expiredDocumentIds };
  }

  // 12. SEGURIDAD DOCUMENTAL (URL TEMPORAL + REGISTRO DE CONSULTAS)
  public issueTempDocumentUrl(documentId: string, actorUserId: string, actorRole: string): { url: string; expiresAt: string } {
    const role = actorRole.toUpperCase();
    const doc = this.findDocument(documentId);
    if (!doc) throw new GovernanceError(404, 'DOCUMENT_NOT_FOUND', 'Documento no encontrado.');
    const isAdmin = role === 'ADMIN' || role === 'SUPER_ADMIN';
    const isOwner = doc.ownerId === actorUserId || this.isModelOwnerOfPerson(actorUserId, doc.ownerId);

    if (!isAdmin && !isOwner) {
      this.docAuditLog.push({
        at: new Date().toISOString(),
        documentId,
        actorUserId,
        actorRole: role,
        action: 'TEMP_URL_ISSUED',
        allowed: false,
        reason: 'FORBIDDEN_DOCUMENT_ACCESS',
      });
      throw new GovernanceError(403, 'FORBIDDEN_DOCUMENT_ACCESS', 'No tiene permisos para consultar este documento.');
    }
    const exp = Date.now() + 120_000;
    const sig = createHmac('sha256', this.hmacSecret).update(`${documentId}:${exp}`).digest('hex').slice(0, 24);
    this.docAuditLog.push({
      at: new Date().toISOString(),
      documentId,
      actorUserId,
      actorRole: role,
      action: 'TEMP_URL_ISSUED',
      allowed: true,
      reason: 'AUTHORIZED_TEMP_URL',
    });
    return {
      url: `/api/v1/governance/documents/${documentId}/download?exp=${exp}&sig=${sig}`,
      expiresAt: new Date(exp).toISOString(),
    };
  }

  private findDocument(documentId: string): ProtectedDocumentRecord | null {
    for (const m of this.models.values()) {
      for (const p of m.persons) {
        if (p.document.documentId === documentId) return p.document;
      }
    }
    for (const s of this.studios.values()) {
      if (s.representativeDocument.documentId === documentId) return s.representativeDocument;
      if (s.organizationDocument.documentId === documentId) return s.organizationDocument;
    }
    return null;
  }

  private isModelOwnerOfPerson(userId: string, personId: string): boolean {
    for (const m of this.models.values()) {
      if (m.ownerUserId === userId && m.persons.some((p) => p.personId === personId)) return true;
    }
    return false;
  }

  // 9 & 10. RETIRO DE MODELOS Y RETIRO DE ESTUDIOS
  public requestModelWithdrawal(input: {
    modelAccountId: string;
    actorUserId: string;
    identityConfirmed: boolean;
    consentConfirmed: boolean;
  }): WithdrawalRequestRecord {
    const model = this.models.get(input.modelAccountId);
    if (!model) throw new GovernanceError(404, 'MODEL_NOT_FOUND', 'Cuenta de modelo no encontrada.');
    if (model.ownerUserId !== input.actorUserId) {
      throw new GovernanceError(403, 'FORBIDDEN_WITHDRAWAL', 'Solo la titular puede solicitar el retiro.');
    }
    if (!input.identityConfirmed || !input.consentConfirmed) {
      throw new GovernanceError(400, 'CONFIRMATION_REQUIRED', 'Se requiere confirmación de identidad y voluntad.');
    }
    const req: WithdrawalRequestRecord = {
      requestId: `wdr-${randomUUID()}`,
      targetType: 'MODEL',
      targetId: input.modelAccountId,
      actorUserId: input.actorUserId,
      identityConfirmed: true,
      consentConfirmed: true,
      pendingOperationsReviewed: true,
      pendingBalanceCents: model.pendingBalanceCents,
      status: 'COMPLETED',
      disposition: 'RETAINED_FOR_COMPLIANCE',
      createdAt: new Date().toISOString(),
      completedAt: new Date().toISOString(),
    };
    model.lifecycleState = 'DEACTIVATED';
    for (const p of model.persons) {
      p.lifecycleState = 'DEACTIVATED';
      p.authorizationStatus = 'SUSPENDED';
    }
    for (const link of this.links.values()) {
      if (link.modelAccountId === input.modelAccountId && link.status === 'ACTIVE') {
        link.status = 'UNLINKED';
        link.unlinkedAt = new Date().toISOString();
        link.history.push({ at: new Date().toISOString(), event: 'UNLINKED_ON_MODEL_WITHDRAWAL', actorId: input.actorUserId });
      }
    }
    this.withdrawals.set(req.requestId, req);
    return req;
  }

  public requestStudioWithdrawal(input: {
    studioId: string;
    actorUserId: string;
    representativeConfirmed: boolean;
  }): WithdrawalRequestRecord {
    const studio = this.studios.get(input.studioId);
    if (!studio) throw new GovernanceError(404, 'STUDIO_NOT_FOUND', 'Estudio no encontrado.');
    if (studio.representativeUserId !== input.actorUserId) {
      throw new GovernanceError(403, 'FORBIDDEN_WITHDRAWAL', 'Solo el representante autorizado puede solicitar el cierre.');
    }
    if (!input.representativeConfirmed) {
      throw new GovernanceError(400, 'REPRESENTATIVE_CONFIRMATION_REQUIRED', 'Confirmación del representante requerida.');
    }
    studio.lifecycleState = 'DEACTIVATED';
    for (const link of this.links.values()) {
      if (link.studioId === input.studioId && link.status === 'ACTIVE') {
        link.status = 'UNLINKED';
        link.unlinkedAt = new Date().toISOString();
        link.history.push({ at: new Date().toISOString(), event: 'UNLINKED_ON_STUDIO_WITHDRAWAL', actorId: input.actorUserId });
        this.pushNotification(link.modelAccountId, `El estudio ${studio.commercialName} solicitó cierre; tu vinculación fue cerrada.`);
      }
    }
    const req: WithdrawalRequestRecord = {
      requestId: `wdr-${randomUUID()}`,
      targetType: 'STUDIO',
      targetId: input.studioId,
      actorUserId: input.actorUserId,
      identityConfirmed: true,
      consentConfirmed: true,
      pendingOperationsReviewed: true,
      pendingBalanceCents: 0,
      status: 'COMPLETED',
      disposition: 'RETAINED_FOR_COMPLIANCE',
      createdAt: new Date().toISOString(),
      completedAt: new Date().toISOString(),
    };
    this.withdrawals.set(req.requestId, req);
    return req;
  }

  public getGovernanceAuditLog() {
    return {
      adminActions: [...this.adminAuditLog],
      documentAccesses: [...this.docAuditLog],
      withdrawals: Array.from(this.withdrawals.values()),
    };
  }
}
