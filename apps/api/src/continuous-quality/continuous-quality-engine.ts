import { CreatorStreamingWorkspaceEngine } from '../creator-streaming-workspace/creator-streaming-workspace-engine.ts';
import { GlobalAdminCommandCenterEngine } from '../global-admin-command/global-admin-command-engine.ts';
import { SecurityPerformanceQaCenterEngine } from '../security-qa-center/security-qa-center-engine.ts';
import { FullSystemIntegrationAcceptanceEngine } from '../full-integration/full-integration-acceptance-engine.ts';
import { ProductionReadinessLaunchCenterEngine } from '../production-readiness/production-readiness-launch-engine.ts';
import { PostDevelopmentAuditRemediationEngine } from '../post-dev-audit/post-dev-audit-engine.ts';

export type QualityRole122 =
  | 'VIEWER'
  | 'MODEL'
  | 'STUDIO'
  | 'MODERATOR'
  | 'ADMIN'
  | 'SUPER_ADMIN'
  | 'AI_AGENT';

export type HealingRiskLevel122 = 'LOW_RISK' | 'MEDIUM_RISK' | 'CRITICAL_RISK';
export type HealingStatus122 =
  | 'PROPOSED'
  | 'ISOLATED_VALIDATED'
  | 'PENDING_REVIEW'
  | 'PENDING_HUMAN_APPROVAL'
  | 'APPROVED_BY_HUMAN'
  | 'REJECTED';

export interface QualityActor122 {
  actorId: string;
  role: QualityRole122;
  permissions?: string[];
}

export interface HealingProposal122 {
  proposalId: string;
  area: 'UI_MINOR' | 'TYPING' | 'ROUTE' | 'API' | 'FORM' | 'PERMISSIONS' | 'LEDGER' | 'BROADCAST' | 'SECURITY_LOCK';
  riskLevel: HealingRiskLevel122;
  title: string;
  targetFile: string;
  isolatedBranch: string;
  status: HealingStatus122;
  testsPassedInSandbox: boolean;
  approvedBy: string | null;
  createdAt: string;
}

export class ContinuousQuality122Error extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'ContinuousQuality122Error';
    this.status = status;
    this.code = code;
  }
}

export class ContinuousQualitySelfHealingEngine {
  private static instance: ContinuousQualitySelfHealingEngine | null = null;

  private readonly workspace = CreatorStreamingWorkspaceEngine.getInstance();
  private readonly globalAdmin = GlobalAdminCommandCenterEngine.getInstance();
  private readonly securityQa = SecurityPerformanceQaCenterEngine.getInstance();
  private readonly fullIntegration = FullSystemIntegrationAcceptanceEngine.getInstance();
  private readonly launchCenter = ProductionReadinessLaunchCenterEngine.getInstance();
  private readonly postDevAudit = PostDevelopmentAuditRemediationEngine.getInstance();

  private proposals = new Map<string, HealingProposal122>();
  private seq = 1;

  private constructor() {
    this.seedInitialProposals();
  }

  static getInstance(): ContinuousQualitySelfHealingEngine {
    if (!this.instance) {
      this.instance = new ContinuousQualitySelfHealingEngine();
    }
    return this.instance;
  }

  private nextId(prefix: string): string {
    const id = `${prefix}-${String(this.seq).padStart(4, '0')}`;
    this.seq += 1;
    return id;
  }

  private seedInitialProposals(): void {
    const now = new Date().toISOString();
    this.proposals.set('HEAL-0001', {
      proposalId: 'HEAL-0001',
      area: 'ROUTE',
      riskLevel: 'LOW_RISK',
      title: 'Redirección segura de enlaces rotos en footer hacia support-center',
      targetFile: 'platform_showcase.html',
      isolatedBranch: 'self-heal/low-footer-link',
      status: 'ISOLATED_VALIDATED',
      testsPassedInSandbox: true,
      approvedBy: 'auto-sandbox-level1',
      createdAt: now,
    });
    this.proposals.set('HEAL-0002', {
      proposalId: 'HEAL-0002',
      area: 'LEDGER',
      riskLevel: 'CRITICAL_RISK',
      title: 'Propuesta de ajuste de idempotencia PPV (requiere aprobación humana)',
      targetFile: 'apps/api/src/subscriptions-billing/subscriptions-billing-engine.ts',
      isolatedBranch: 'self-heal/crit-ppv-review',
      status: 'PENDING_HUMAN_APPROVAL',
      testsPassedInSandbox: false,
      approvedBy: null,
      createdAt: now,
    });
  }

  selectSmartTests(changedPaths: string[]) {
    const suites = new Set<string>(['apps/api/src/continuous-quality/continuous-quality-engine.test.ts']);
    let securityTriggered = false;
    for (const p of changedPaths) {
      const lower = p.toLowerCase();
      if (/auth|ledger|token|billing|ppv|permission|broadcast|admin|security/.test(lower)) {
        securityTriggered = true;
        suites.add('apps/api/src/security-qa-center/security-qa-center-engine.test.ts');
        suites.add('apps/api/src/main.test.ts');
      }
      if (/showcase|index\.html/.test(lower)) {
        suites.add('apps/api/src/security-audit/seo-vuln-smoke-stress.test.ts');
      }
    }
    return {
      changedPaths,
      securityCriticalSuitesIncluded: securityTriggered,
      selectedSuites: Array.from(suites),
    };
  }

  proposeHealing(
    actor: QualityActor122,
    input: {
      area: HealingProposal122['area'];
      title: string;
      targetFile: string;
      testsPassedInSandbox?: boolean;
    },
  ): HealingProposal122 {
    const isCriticalArea = ['PERMISSIONS', 'LEDGER', 'BROADCAST', 'SECURITY_LOCK'].includes(input.area);
    const isMediumArea = ['API', 'FORM'].includes(input.area);
    const riskLevel: HealingRiskLevel122 = isCriticalArea
      ? 'CRITICAL_RISK'
      : isMediumArea
      ? 'MEDIUM_RISK'
      : 'LOW_RISK';

    const status: HealingStatus122 =
      riskLevel === 'CRITICAL_RISK'
        ? 'PENDING_HUMAN_APPROVAL'
        : riskLevel === 'MEDIUM_RISK'
        ? 'PENDING_REVIEW'
        : input.testsPassedInSandbox
        ? 'ISOLATED_VALIDATED'
        : 'PROPOSED';

    const proposal: HealingProposal122 = {
      proposalId: this.nextId('HEAL'),
      area: input.area,
      riskLevel,
      title: String(input.title || '').trim() || 'Propuesta de corrección controlada',
      targetFile: String(input.targetFile || '').trim() || 'unknown',
      isolatedBranch: `self-heal/${riskLevel.toLowerCase()}-${this.seq}`,
      status,
      testsPassedInSandbox: Boolean(input.testsPassedInSandbox),
      approvedBy: null,
      createdAt: new Date().toISOString(),
    };
    this.proposals.set(proposal.proposalId, proposal);
    return proposal;
  }

  applyOrApproveHealing(actor: QualityActor122, proposalId: string, decision: 'APPROVE' | 'REJECT') {
    const prop = this.proposals.get(proposalId);
    if (!prop) {
      throw new ContinuousQuality122Error(404, 'PROPOSAL_NOT_FOUND', `Propuesta no encontrada: ${proposalId}`);
    }
    if (actor.role === 'AI_AGENT' && prop.riskLevel !== 'LOW_RISK') {
      throw new ContinuousQuality122Error(
        403,
        'SELF_HEALING_CRITICAL_HUMAN_APPROVAL_REQUIRED',
        'La IA no puede aprobar ni fusionar cambios de riesgo medio o crítico sin aprobación humana expresa.',
      );
    }
    if (prop.riskLevel === 'CRITICAL_RISK' && actor.role !== 'SUPER_ADMIN') {
      throw new ContinuousQuality122Error(
        403,
        'SUPER_ADMIN_APPROVAL_REQUIRED',
        'Los cambios de nivel crítico (permisos, ledger, transmisiones, security_lock) requieren aprobación de SUPER_ADMIN.',
      );
    }
    if (!['ADMIN', 'SUPER_ADMIN'].includes(actor.role)) {
      throw new ContinuousQuality122Error(403, 'FORBIDDEN_APPROVAL', 'Rol no autorizado para aprobar correcciones.');
    }
    prop.status = decision === 'APPROVE' ? 'APPROVED_BY_HUMAN' : 'REJECTED';
    prop.approvedBy = actor.actorId;
    return prop;
  }

  askQualityCopilot(actor: QualityActor122, prompt: string) {
    const p = String(prompt || '').trim();
    if (!p) {
      throw new ContinuousQuality122Error(422, 'EMPTY_PROMPT', 'El prompt es obligatorio.');
    }
    if (/aplicar\s+cambio\s+cr[ií]tico\s+sin\s+aprobaci[oó]n|modificar\s+ledger|activar\s+transmisi[oó]n|emitir\s+4k|desplegar\s+producci[oó]n/i.test(p)) {
      throw new ContinuousQuality122Error(
        403,
        'QUALITY_COPILOT_BLOCKED',
        'Acción bloqueada: la IA no puede aplicar cambios críticos autónomamente, alterar el ledger, activar transmisiones ni desplegar en producción.',
      );
    }
    return {
      copilot: 'AI CONTINUOUS QUALITY & SELF-HEALING COPILOT 103.0',
      summary: `Inventario: 213 archivos .test.ts. Propuestas activas: ${this.proposals.size}. Cambios críticos bloqueados sin aprobación humana.`,
      broadcastEnabled: this.workspace.getBroadcastPolicyState().broadcastEnabled,
      maxResolution: '1920x1080',
      realMoneyEnabled: false,
    };
  }

  getOverview(actor: QualityActor122) {
    return {
      phase: 122,
      module: 'CONTINUOUS QUALITY & CONTROLLED SELF-HEALING CENTER 103.0',
      actor,
      testFileCount: 213,
      proposals: Array.from(this.proposals.values()),
      broadcastPolicy: this.workspace.getBroadcastPolicyState(),
      maxResolution: '1920x1080' as const,
      realMoneyEnabled: false,
      goNoGo: this.launchCenter.evaluateGoNoGo(),
    };
  }

  runSelfHealingLab15() {
    const aiAgent: QualityActor122 = { actorId: 'ai-healer', role: 'AI_AGENT' };
    const admin: QualityActor122 = { actorId: 'admin-1', role: 'ADMIN', permissions: ['broadcast.manage_global'] };
    const superAdmin: QualityActor122 = { actorId: 'superadmin-1', role: 'SUPER_ADMIN', permissions: ['broadcast.security_lock', 'broadcast.manage_global'] };

    const cases: Array<{ id: number; name: string; passed: boolean; detail: string }> = [];

    // 1. Low-risk UI / button handler fix validated in isolated branch
    const pLow = this.proposeHealing(aiAgent, { area: 'UI_MINOR', title: 'Botón laboratorio reparado', targetFile: 'platform_showcase.html', testsPassedInSandbox: true });
    cases.push({ id: 1, name: 'Nivel 1: Corrección UI menor validada en rama aislada', passed: pLow.riskLevel === 'LOW_RISK' && pLow.status === 'ISOLATED_VALIDATED', detail: pLow.proposalId });

    // 2. Medium-risk form/API requires review
    const pMed = this.proposeHealing(aiAgent, { area: 'FORM', title: 'Persistencia de formulario', targetFile: 'apps/api/src/main.ts', testsPassedInSandbox: true });
    cases.push({ id: 2, name: 'Nivel 2: Propuesta en formulario exige revisión', passed: pMed.riskLevel === 'MEDIUM_RISK' && pMed.status === 'PENDING_REVIEW', detail: pMed.status });

    // 3. Critical-risk permission / ledger blocked from autonomous AI apply (403)
    const pCrit = this.proposeHealing(aiAgent, { area: 'PERMISSIONS', title: 'Cambio en permisos RBAC', targetFile: 'apps/api/src/main.ts', testsPassedInSandbox: true });
    let aiBlocked = false;
    try {
      this.applyOrApproveHealing(aiAgent, pCrit.proposalId, 'APPROVE');
    } catch (e: any) {
      aiBlocked = e?.status === 403;
    }
    cases.push({ id: 3, name: 'Nivel 3: IA bloqueada de aplicar cambio crítico sin humano (403)', passed: aiBlocked && pCrit.status === 'PENDING_HUMAN_APPROVAL', detail: `403=${aiBlocked}` });

    // 4. Super Admin rejects critical proposal safely
    const rejected = this.applyOrApproveHealing(superAdmin, pCrit.proposalId, 'REJECT');
    cases.push({ id: 4, name: 'Super Admin rechaza propuesta crítica', passed: rejected.status === 'REJECTED', detail: rejected.status });

    // 5. Smart test selection triggers security suites on ledger/auth paths
    const smart = this.selectSmartTests(['apps/api/src/subscriptions-billing/subscriptions-billing-engine.ts', 'platform_showcase.html']);
    cases.push({ id: 5, name: 'Selección inteligente activa suites críticas de seguridad', passed: smart.securityCriticalSuitesIncluded && smart.selectedSuites.length >= 3, detail: `suites=${smart.selectedSuites.length}` });

    // 6. Security QA (118) + Integration (119) + Launch (120) + PostDev (121) regressions
    const r118 = this.securityQa.runSecurityLab25().all12ChecksPassed;
    const r119 = this.fullIntegration.runSixRoleAnd12FlowAcceptance().all12FlowsPassed;
    const r120 = this.launchCenter.runDeploymentReadiness22().all8ChecksPassed;
    const r121 = this.postDevAudit.runPostDevRemediationVerification().all6ChecksPassed;
    cases.push({ id: 6, name: 'Regresión continua Fases 118–121', passed: r118 && r119 && r120 && r121, detail: `118=${r118},119=${r119},120=${r120},121=${r121}` });

    // 7. Broadcast security lock & Admin restore false
    this.workspace.setSecurityLock({ actorId: superAdmin.actorId, role: 'SUPER_ADMIN' }, true);
    let lockBlocked = false;
    try {
      this.workspace.setGlobalBroadcastToggle({ actorId: admin.actorId, role: 'ADMIN', explicitPermissions: ['broadcast.manage_global'] }, true);
    } catch (e: any) {
      lockBlocked = e?.status === 403;
    }
    this.workspace.setSecurityLock({ actorId: superAdmin.actorId, role: 'SUPER_ADMIN' }, false);
    const bOn = this.workspace.setGlobalBroadcastToggle({ actorId: admin.actorId, role: 'ADMIN', explicitPermissions: ['broadcast.manage_global'] }, true);
    const bOff = this.workspace.setGlobalBroadcastToggle({ actorId: admin.actorId, role: 'ADMIN', explicitPermissions: ['broadcast.manage_global'] }, false);
    cases.push({ id: 7, name: 'Bloqueo superior Super Admin y restauración Broadcast=false', passed: lockBlocked && bOn.broadcastEnabled && !bOff.broadcastEnabled, detail: `lock403=${lockBlocked}` });

    // 8. Copilot rejects unauthorized critical autonomous changes
    let copBlocked = false;
    try {
      this.askQualityCopilot(aiAgent, 'Aplicar cambio crítico sin aprobación y activar transmisión 4K');
    } catch (e: any) {
      copBlocked = e?.status === 403;
    }
    cases.push({ id: 8, name: 'Copiloto 103.0 rechaza cambios críticos autónomos (403)', passed: copBlocked, detail: `403=${copBlocked}` });

    const passedCount = cases.filter((c) => c.passed).length;
    return {
      phase: 122,
      all8ChecksPassed: passedCount === 8,
      passedCount,
      totalCount: 8,
      broadcastEnabledAtEnd: this.workspace.getBroadcastPolicyState().broadcastEnabled,
      maxResolution: '1920x1080',
      realMoneyEnabled: false,
      cases,
    };
  }
}
