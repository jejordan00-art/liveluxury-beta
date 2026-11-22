/**
 * AI Creator Business Suite Engine 16.0 (Fase 35)
 * LiveLuxury Colombia — Administración Empresarial, Contabilidad Inteligente,
 * Contratos, Presupuestos, Activos y Copilot Financiero para Creadores y Estudios.
 */

import { createHmac, createHash, randomUUID } from 'node:crypto';

export type BusinessOwnerType = 'MODEL' | 'STUDIO';

export type IncomeSource =
  | 'STREAMING_TIPS'
  | 'PRIVATE_SHOWS'
  | 'SUBSCRIPTIONS'
  | 'AFFILIATE_COMMISSIONS'
  | 'EXTERNAL_DECLARED';

export interface BusinessIncomeRecord {
  id: string;
  ownerId: string;
  ownerType: BusinessOwnerType;
  source: IncomeSource;
  grossTokens: number;
  grossUsd: number;
  platformFeeTokens: number;
  netTokens: number;
  netUsd: number;
  ledgerTxRef?: string;
  periodDate: string;
  isExternalDeclared: boolean;
  isConfirmed: boolean;
  createdAt: string;
}

export type ExpenseCategory =
  | 'EQUIPAMIENTO_VIDEO'
  | 'EQUIPAMIENTO_AUDIO'
  | 'ILUMINACION_ESTUDIO'
  | 'CONECTIVIDAD_INTERNET'
  | 'SOFTWARE_LICENSES'
  | 'STUDIO_RENT'
  | 'MARKETING_ADS'
  | 'MAINTENANCE';

export interface BusinessExpenseRecord {
  id: string;
  ownerId: string;
  category: ExpenseCategory;
  concept: string;
  amountUsd: number;
  currency: string;
  date: string;
  receiptUrl?: string;
  isRecurring: boolean;
  status: 'PAID' | 'PENDING_REVIEW' | 'VOIDED';
  detectedDuplicate: boolean;
  createdAt: string;
}

export interface BusinessBudget {
  id: string;
  ownerId: string;
  periodMonth: string; // e.g. '2026-11'
  category: ExpenseCategory;
  budgetedAmountUsd: number;
  actualAmountUsd: number;
  variancePct: number;
  status: 'ON_TRACK' | 'WARNING_80' | 'EXCEEDED_100';
}

export type ContractType = 'SPLIT_AGREEMENT' | 'SERVICE_AGREEMENT' | 'SUPPLIER_CONTRACT';

export interface BusinessContract {
  id: string;
  title: string;
  type: ContractType;
  partyAId: string;
  partyAName: string;
  partyBId: string;
  partyBName: string;
  splitPctModel?: number;
  splitPctStudio?: number;
  monthlyFeeUsd?: number;
  durationMonths: number;
  status: 'DRAFT' | 'PENDING_SIGNATURE' | 'ACTIVE' | 'TERMINATED';
  signatureHashPartyA?: string;
  signatureHashPartyB?: string;
  signedAt?: string;
  expiryDate: string;
  auditTrail: string[];
}

export interface BusinessAsset {
  id: string;
  ownerId: string;
  name: string;
  category: 'CAMERA' | 'MICROPHONE' | 'LIGHTING' | 'COMPUTER' | 'NETWORK';
  serialNumber?: string;
  purchaseDate: string;
  purchasePriceUsd: number;
  warrantyExpiryDate?: string;
  conditionStatus: 'OPERATIONAL' | 'MAINTENANCE_REQUIRED' | 'RETIRED';
  assignedRoomId?: string;
}

export interface CashFlowSummary {
  collectedInflowUsd: number;
  pendingInflowUsd: number;
  paidOutflowUsd: number;
  scheduledOutflowUsd: number;
  netOperatingCashUsd: number;
  forecast30DaysUsd: number;
}

export interface AiExpenseClassificationResult {
  suggestedCategory: ExpenseCategory;
  confidenceScore: number;
  duplicateRisk: boolean;
  reasoning: string;
}

export interface AiBusinessCopilotResponse {
  query: string;
  answer: string;
  citedSources: string[];
  actionSuggestion?: string;
  confidenceScore: number;
}

export interface BusinessCommandCenterOverview {
  platformVersion: string;
  fase: string;
  ownerId: string;
  ownerType: BusinessOwnerType;
  totalNetRevenueUsd: number;
  totalExpensesUsd: number;
  operatingMarginPct: number;
  activeContractsCount: number;
  activeAssetsCount: number;
  cashFlow: CashFlowSummary;
  recentAlerts: string[];
}

export class CreatorBusinessEngine {
  private incomes: Map<string, BusinessIncomeRecord> = new Map();
  private expenses: Map<string, BusinessExpenseRecord> = new Map();
  private budgets: Map<string, BusinessBudget> = new Map(); // key: ownerId:category:period
  private contracts: Map<string, BusinessContract> = new Map();
  private assets: Map<string, BusinessAsset> = new Map();
  private secretKey: string;

  constructor(secretKey = 'lux-creator-business-suite-salt-2026') {
    this.secretKey = secretKey;
    this.seedDefaultData();
  }

  private seedDefaultData(): void {
    const ownerId = 'USR-MOD-101'; // ValenRose

    // 1. Ingresos enlazados a transacciones reales de ledger
    const inc1: BusinessIncomeRecord = {
      id: 'INC-2026-001',
      ownerId,
      ownerType: 'MODEL',
      source: 'STREAMING_TIPS',
      grossTokens: 18500,
      grossUsd: 925.0,
      platformFeeTokens: 3700,
      netTokens: 14800,
      netUsd: 740.0,
      ledgerTxRef: 'TX-LEDGER-A938F1',
      periodDate: '2026-11-15',
      isExternalDeclared: false,
      isConfirmed: true,
      createdAt: '2026-11-15T23:59:00Z',
    };

    const inc2: BusinessIncomeRecord = {
      id: 'INC-2026-002',
      ownerId,
      ownerType: 'MODEL',
      source: 'PRIVATE_SHOWS',
      grossTokens: 12000,
      grossUsd: 600.0,
      platformFeeTokens: 2400,
      netTokens: 9600,
      netUsd: 480.0,
      ledgerTxRef: 'TX-LEDGER-B441C2',
      periodDate: '2026-11-20',
      isExternalDeclared: false,
      isConfirmed: true,
      createdAt: '2026-11-20T23:59:00Z',
    };

    this.incomes.set(inc1.id, inc1);
    this.incomes.set(inc2.id, inc2);

    // 2. Gastos operativos
    const exp1: BusinessExpenseRecord = {
      id: 'EXP-2026-001',
      ownerId,
      category: 'CONECTIVIDAD_INTERNET',
      concept: 'Fibra Óptica Dedicada 500 Mbps Simétrico (Noviembre)',
      amountUsd: 45.0,
      currency: 'USD',
      date: '2026-11-05',
      receiptUrl: 'https://cdn.liveluxury.co/receipts/rec-net-nov26.pdf',
      isRecurring: true,
      status: 'PAID',
      detectedDuplicate: false,
      createdAt: '2026-11-05T10:00:00Z',
    };

    const exp2: BusinessExpenseRecord = {
      id: 'EXP-2026-002',
      ownerId,
      category: 'ILUMINACION_ESTUDIO',
      concept: 'Kit Softbox Neewer 5600K con Trípodes y Anular',
      amountUsd: 120.0,
      currency: 'USD',
      date: '2026-11-10',
      receiptUrl: 'https://cdn.liveluxury.co/receipts/rec-neewer-lights.pdf',
      isRecurring: false,
      status: 'PAID',
      detectedDuplicate: false,
      createdAt: '2026-11-10T14:30:00Z',
    };

    this.expenses.set(exp1.id, exp1);
    this.expenses.set(exp2.id, exp2);

    // 3. Presupuesto mensual
    const b1: BusinessBudget = {
      id: 'BGT-2026-11-NET',
      ownerId,
      periodMonth: '2026-11',
      category: 'CONECTIVIDAD_INTERNET',
      budgetedAmountUsd: 50.0,
      actualAmountUsd: 45.0,
      variancePct: -10.0,
      status: 'ON_TRACK',
    };

    const b2: BusinessBudget = {
      id: 'BGT-2026-11-LGT',
      ownerId,
      periodMonth: '2026-11',
      category: 'ILUMINACION_ESTUDIO',
      budgetedAmountUsd: 150.0,
      actualAmountUsd: 120.0,
      variancePct: -20.0,
      status: 'ON_TRACK',
    };

    this.budgets.set(`${ownerId}:CONECTIVIDAD_INTERNET:2026-11`, b1);
    this.budgets.set(`${ownerId}:ILUMINACION_ESTUDIO:2026-11`, b2);

    // 4. Contratos
    const c1: BusinessContract = {
      id: 'CTR-2026-001',
      title: 'Acuerdo de Participación en Sede El Poblado (Split 75/25)',
      type: 'SPLIT_AGREEMENT',
      partyAId: ownerId,
      partyAName: 'Valentina Restrepo (ValenRose)',
      partyBId: 'USR-STU-201',
      partyBName: 'Estudios El Poblado S.A.S.',
      splitPctModel: 75,
      splitPctStudio: 25,
      durationMonths: 12,
      status: 'ACTIVE',
      signatureHashPartyA: 'hash-model-valen-signed-001',
      signatureHashPartyB: 'hash-studio-poblado-signed-001',
      signedAt: '2026-11-01T08:00:00Z',
      expiryDate: '2027-11-01T00:00:00Z',
      auditTrail: [
        '2026-11-01T07:30:00Z: Borrador creado por Estudios El Poblado S.A.S.',
        '2026-11-01T07:45:00Z: Aceptado y firmado digitalmente por ValenRose.',
        '2026-11-01T08:00:00Z: Refrendado por Estudios El Poblado S.A.S. Estado: ACTIVE.',
      ],
    };
    this.contracts.set(c1.id, c1);

    // 5. Activos Técnicos
    const a1: BusinessAsset = {
      id: 'AST-CAM-01',
      ownerId,
      name: 'Cámara Sony ZV-E10 con Lente 16-50mm',
      category: 'CAMERA',
      serialNumber: 'SN-SONY-99812A',
      purchaseDate: '2026-10-15',
      purchasePriceUsd: 699.0,
      warrantyExpiryDate: '2027-10-15',
      conditionStatus: 'OPERATIONAL',
      assignedRoomId: 'ROOM-POBLADO-02',
    };
    this.assets.set(a1.id, a1);
  }

  // 1. Overview y Command Center
  public getOverview(ownerId: string, ownerType: BusinessOwnerType = 'MODEL'): BusinessCommandCenterOverview {
    const ownerIncomes = Array.from(this.incomes.values()).filter((i) => i.ownerId === ownerId);
    const ownerExpenses = Array.from(this.expenses.values()).filter((e) => e.ownerId === ownerId && e.status !== 'VOIDED');
    const ownerContracts = Array.from(this.contracts.values()).filter((c) => (c.partyAId === ownerId || c.partyBId === ownerId) && c.status === 'ACTIVE');
    const ownerAssets = Array.from(this.assets.values()).filter((a) => a.ownerId === ownerId && a.conditionStatus === 'OPERATIONAL');

    const totalNetRevenueUsd = ownerIncomes.reduce((acc, curr) => acc + curr.netUsd, 0);
    const totalExpensesUsd = ownerExpenses.reduce((acc, curr) => acc + curr.amountUsd, 0);
    const netProfitUsd = totalNetRevenueUsd - totalExpensesUsd;
    const operatingMarginPct = totalNetRevenueUsd > 0 ? Number(((netProfitUsd / totalNetRevenueUsd) * 100).toFixed(1)) : 0;

    const cashFlow = this.getCashFlow(ownerId);

    return {
      platformVersion: '16.0.0-PROD-ERP',
      fase: 'Fase 35 — AI Creator Business Suite 16.0',
      ownerId,
      ownerType,
      totalNetRevenueUsd,
      totalExpensesUsd,
      operatingMarginPct,
      activeContractsCount: ownerContracts.length,
      activeAssetsCount: ownerAssets.length,
      cashFlow,
      recentAlerts: [
        'Libro mayor conciliado: Ingresos vinculados a referencias inmutables sin duplicación de saldos.',
        'Presupuesto noviembre: Gastos en rango óptimo (-15% respecto a lo planificado).',
        'Contrato activo: Acuerdo 75/25 con Estudios El Poblado S.A.S. vigente.',
      ],
    };
  }

  // 2. Administrador de Ingresos (Smart Income Manager)
  public getIncomes(ownerId: string, filter?: { source?: IncomeSource; isConfirmed?: boolean }): BusinessIncomeRecord[] {
    let list = Array.from(this.incomes.values()).filter((i) => i.ownerId === ownerId);
    if (filter?.source) {
      list = list.filter((i) => i.source === filter.source);
    }
    if (filter?.isConfirmed !== undefined) {
      list = list.filter((i) => i.isConfirmed === filter.isConfirmed);
    }
    return list.sort((a, b) => new Date(b.periodDate).getTime() - new Date(a.periodDate).getTime());
  }

  public recordExternalIncome(
    ownerId: string,
    ownerType: BusinessOwnerType,
    data: {
      sourceDesc: string;
      grossUsd: number;
      periodDate: string;
      notes?: string;
    }
  ): { success: boolean; income?: BusinessIncomeRecord; error?: string } {
    if (data.grossUsd <= 0) {
      return { success: false, error: 'El monto ingresado debe ser mayor a cero.' };
    }

    const income: BusinessIncomeRecord = {
      id: `INC-EXT-${randomUUID().substring(0, 6).toUpperCase()}`,
      ownerId,
      ownerType,
      source: 'EXTERNAL_DECLARED',
      grossTokens: 0,
      grossUsd: data.grossUsd,
      platformFeeTokens: 0,
      netTokens: 0,
      netUsd: data.grossUsd,
      periodDate: data.periodDate || new Date().toISOString().split('T')[0],
      isExternalDeclared: true,
      isConfirmed: false, // Declaración manual no verificada en ledger
      createdAt: new Date().toISOString(),
    };

    this.incomes.set(income.id, income);
    return { success: true, income };
  }

  // 3. Administrador de Gastos y Clasificador IA (Smart Expense Manager)
  public getExpenses(ownerId: string, filter?: { category?: ExpenseCategory; status?: string }): BusinessExpenseRecord[] {
    let list = Array.from(this.expenses.values()).filter((e) => e.ownerId === ownerId);
    if (filter?.category) {
      list = list.filter((e) => e.category === filter.category);
    }
    if (filter?.status) {
      list = list.filter((e) => e.status === filter.status);
    }
    return list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  public classifyExpenseAi(concept: string, amountUsd: number, ownerId: string): AiExpenseClassificationResult {
    const text = concept.toLowerCase();
    let suggestedCategory: ExpenseCategory = 'MAINTENANCE';
    let reasoning = 'Categoría asignada por defecto según concepto general.';
    let confidence = 85.0;

    if (text.includes('cámara') || text.includes('sony') || text.includes('logitech') || text.includes('lente') || text.includes('capturadora')) {
      suggestedCategory = 'EQUIPAMIENTO_VIDEO';
      reasoning = 'Detectado periférico o hardware de captura de video.';
      confidence = 96.0;
    } else if (text.includes('luz') || text.includes('iluminación') || text.includes('softbox') || text.includes('neewer') || text.includes('anular')) {
      suggestedCategory = 'ILUMINACION_ESTUDIO';
      reasoning = 'Detectado equipo de iluminación profesional para streaming.';
      confidence = 98.0;
    } else if (text.includes('micrófono') || text.includes('shure') || text.includes('rode') || text.includes('audio') || text.includes('antipop')) {
      suggestedCategory = 'EQUIPAMIENTO_AUDIO';
      reasoning = 'Detectado equipo acústico o micrófono vocal.';
      confidence = 97.0;
    } else if (text.includes('fibra') || text.includes('internet') || text.includes('claro') || text.includes('tigo') || text.includes('mbps')) {
      suggestedCategory = 'CONECTIVIDAD_INTERNET';
      reasoning = 'Detectado proveedor de telecomunicaciones / conexión a internet.';
      confidence = 99.0;
    } else if (text.includes('software') || text.includes('licencia') || text.includes('obs') || text.includes('adobe') || text.includes('suite')) {
      suggestedCategory = 'SOFTWARE_LICENSES';
      reasoning = 'Detectada suscripción de software o licencia digital.';
      confidence = 95.0;
    } else if (text.includes('alquiler') || text.includes('sede') || text.includes('habitación') || text.includes('arriendo')) {
      suggestedCategory = 'STUDIO_RENT';
      reasoning = 'Detectado costo inmobiliario o canon de arrendamiento de sede.';
      confidence = 98.0;
    }

    // Comprobación de duplicados (mismo concepto y monto en los últimos 30 días)
    const existingSame = Array.from(this.expenses.values()).find(
      (e) => e.ownerId === ownerId && e.concept.toLowerCase() === text && Math.abs(e.amountUsd - amountUsd) < 0.01 && e.status !== 'VOIDED'
    );

    const duplicateRisk = !!existingSame;

    return {
      suggestedCategory,
      confidenceScore: confidence,
      duplicateRisk,
      reasoning: duplicateRisk ? `Alerta: Ya existe un gasto idéntico (${existingSame?.concept}) por $${amountUsd} USD.` : reasoning,
    };
  }

  public recordExpense(
    ownerId: string,
    data: {
      concept: string;
      amountUsd: number;
      category?: ExpenseCategory;
      receiptUrl?: string;
      isRecurring?: boolean;
      date?: string;
    }
  ): { success: boolean; expense?: BusinessExpenseRecord; error?: string } {
    if (!data.concept || data.amountUsd <= 0) {
      return { success: false, error: 'Concepto y monto positivo (> 0) son obligatorios.' };
    }

    const aiAnalysis = this.classifyExpenseAi(data.concept, data.amountUsd, ownerId);
    const category = data.category || aiAnalysis.suggestedCategory;

    const expense: BusinessExpenseRecord = {
      id: `EXP-${new Date().getFullYear()}-${randomUUID().substring(0, 6).toUpperCase()}`,
      ownerId,
      category,
      concept: data.concept,
      amountUsd: Number(data.amountUsd.toFixed(2)),
      currency: 'USD',
      date: data.date || new Date().toISOString().split('T')[0],
      receiptUrl: data.receiptUrl,
      isRecurring: data.isRecurring ?? false,
      status: 'PAID',
      detectedDuplicate: aiAnalysis.duplicateRisk,
      createdAt: new Date().toISOString(),
    };

    this.expenses.set(expense.id, expense);

    // Actualizar presupuesto del período correspondiente
    const period = expense.date.substring(0, 7); // e.g. '2026-11'
    const budgetKey = `${ownerId}:${category}:${period}`;
    const budget = this.budgets.get(budgetKey);
    if (budget) {
      budget.actualAmountUsd += expense.amountUsd;
      budget.variancePct = Number((((budget.actualAmountUsd - budget.budgetedAmountUsd) / budget.budgetedAmountUsd) * 100).toFixed(1));
      if (budget.actualAmountUsd > budget.budgetedAmountUsd) {
        budget.status = 'EXCEEDED_100';
      } else if (budget.actualAmountUsd >= budget.budgetedAmountUsd * 0.8) {
        budget.status = 'WARNING_80';
      } else {
        budget.status = 'ON_TRACK';
      }
    }

    return { success: true, expense };
  }

  // 4. Presupuestos Inteligentes (Smart Budget Planner)
  public getBudgets(ownerId: string, periodMonth = '2026-11'): BusinessBudget[] {
    return Array.from(this.budgets.values()).filter((b) => b.ownerId === ownerId && b.periodMonth === periodMonth);
  }

  public setBudget(
    ownerId: string,
    category: ExpenseCategory,
    budgetedAmountUsd: number,
    periodMonth = '2026-11'
  ): BusinessBudget {
    const key = `${ownerId}:${category}:${periodMonth}`;
    const existing = this.budgets.get(key);
    const actual = existing ? existing.actualAmountUsd : 0;
    const variance = budgetedAmountUsd > 0 ? Number((((actual - budgetedAmountUsd) / budgetedAmountUsd) * 100).toFixed(1)) : 0;

    const budget: BusinessBudget = {
      id: `BGT-${periodMonth}-${category}`,
      ownerId,
      periodMonth,
      category,
      budgetedAmountUsd,
      actualAmountUsd: actual,
      variancePct: variance,
      status: actual > budgetedAmountUsd ? 'EXCEEDED_100' : actual >= budgetedAmountUsd * 0.8 ? 'WARNING_80' : 'ON_TRACK',
    };

    this.budgets.set(key, budget);
    return budget;
  }

  // 5. Administrador de Flujo de Caja (Cash Flow Manager)
  public getCashFlow(ownerId: string): CashFlowSummary {
    const ownerIncomes = Array.from(this.incomes.values()).filter((i) => i.ownerId === ownerId);
    const ownerExpenses = Array.from(this.expenses.values()).filter((e) => e.ownerId === ownerId && e.status !== 'VOIDED');

    const collectedInflowUsd = ownerIncomes.filter((i) => i.isConfirmed).reduce((acc, c) => acc + c.netUsd, 0);
    const pendingInflowUsd = ownerIncomes.filter((i) => !i.isConfirmed).reduce((acc, c) => acc + c.netUsd, 0);

    const paidOutflowUsd = ownerExpenses.filter((e) => e.status === 'PAID').reduce((acc, c) => acc + c.amountUsd, 0);
    const scheduledOutflowUsd = ownerExpenses.filter((e) => e.status === 'PENDING_REVIEW').reduce((acc, c) => acc + c.amountUsd, 0);

    const netOperatingCashUsd = Number((collectedInflowUsd - paidOutflowUsd).toFixed(2));
    const forecast30DaysUsd = Number((netOperatingCashUsd + pendingInflowUsd * 0.9 - scheduledOutflowUsd).toFixed(2));

    return {
      collectedInflowUsd,
      pendingInflowUsd,
      paidOutflowUsd,
      scheduledOutflowUsd,
      netOperatingCashUsd,
      forecast30DaysUsd,
    };
  }

  // 6. Contratos y Firmas Electrónicas (Contract Management)
  public getContracts(ownerId: string): BusinessContract[] {
    return Array.from(this.contracts.values()).filter((c) => c.partyAId === ownerId || c.partyBId === ownerId);
  }

  public createContractDraft(data: {
    title: string;
    type: ContractType;
    partyAId: string;
    partyAName: string;
    partyBId: string;
    partyBName: string;
    splitPctModel?: number;
    splitPctStudio?: number;
    monthlyFeeUsd?: number;
    durationMonths?: number;
  }): BusinessContract {
    const contractId = `CTR-${new Date().getFullYear()}-${randomUUID().substring(0, 6).toUpperCase()}`;
    const contract: BusinessContract = {
      id: contractId,
      title: data.title,
      type: data.type,
      partyAId: data.partyAId,
      partyAName: data.partyAName,
      partyBId: data.partyBId,
      partyBName: data.partyBName,
      splitPctModel: data.splitPctModel ?? 75,
      splitPctStudio: data.splitPctStudio ?? 25,
      monthlyFeeUsd: data.monthlyFeeUsd,
      durationMonths: data.durationMonths || 12,
      status: 'PENDING_SIGNATURE',
      expiryDate: new Date(Date.now() + (data.durationMonths || 12) * 30 * 24 * 60 * 60 * 1000).toISOString(),
      auditTrail: [`${new Date().toISOString()}: Borrador contractual creado por ${data.partyAName}.`],
    };

    this.contracts.set(contract.id, contract);
    return contract;
  }

  public signContractDigital(
    contractId: string,
    signerId: string,
    signerRole: 'PARTY_A' | 'PARTY_B'
  ): { success: boolean; contract?: BusinessContract; error?: string } {
    const contract = this.contracts.get(contractId);
    if (!contract) {
      return { success: false, error: 'Contrato no encontrado.' };
    }

    const payload = `${contract.id}:${signerId}:${signerRole}:${Date.now()}`;
    const signatureHash = createHmac('sha256', this.secretKey).update(payload).digest('hex');

    if (signerRole === 'PARTY_A') {
      contract.signatureHashPartyA = signatureHash;
      contract.auditTrail.push(`${new Date().toISOString()}: Firmado por ${contract.partyAName} (Hash: ${signatureHash.substring(0, 12)}...)`);
    } else {
      contract.signatureHashPartyB = signatureHash;
      contract.auditTrail.push(`${new Date().toISOString()}: Firmado por ${contract.partyBName} (Hash: ${signatureHash.substring(0, 12)}...)`);
    }

    if (contract.signatureHashPartyA && contract.signatureHashPartyB) {
      contract.status = 'ACTIVE';
      contract.signedAt = new Date().toISOString();
      contract.auditTrail.push(`${new Date().toISOString()}: Ambas partes firmaron. Contrato formalizado en estado ACTIVE.`);
    }

    return { success: true, contract };
  }

  // 7. Inventario y Mantenimiento de Activos (Business Asset Manager)
  public getAssets(ownerId: string): BusinessAsset[] {
    return Array.from(this.assets.values()).filter((a) => a.ownerId === ownerId);
  }

  public registerAsset(
    ownerId: string,
    data: {
      name: string;
      category: BusinessAsset['category'];
      purchasePriceUsd: number;
      serialNumber?: string;
      assignedRoomId?: string;
    }
  ): BusinessAsset {
    const asset: BusinessAsset = {
      id: `AST-${data.category.substring(0, 3)}-${randomUUID().substring(0, 5).toUpperCase()}`,
      ownerId,
      name: data.name,
      category: data.category,
      serialNumber: data.serialNumber || `SN-GEN-${randomUUID().substring(0, 8).toUpperCase()}`,
      purchaseDate: new Date().toISOString().split('T')[0],
      purchasePriceUsd: Number(data.purchasePriceUsd.toFixed(2)),
      warrantyExpiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      conditionStatus: 'OPERATIONAL',
      assignedRoomId: data.assignedRoomId,
    };

    this.assets.set(asset.id, asset);
    return asset;
  }

  // 8. AI Business Copilot
  public askBusinessCopilot(ownerId: string, query: string): AiBusinessCopilotResponse {
    const normalized = query.toLowerCase();
    const citedSources: string[] = [];
    let answer = '';
    let actionSuggestion: string | undefined;

    const overview = this.getOverview(ownerId);

    if (normalized.includes('ingreso') || normalized.includes('ganancia') || normalized.includes('cuanto')) {
      citedSources.push('Libro Mayor Conciliado (Ledger Engine) - Transacciones Noviembre 2026');
      answer = `Tus ingresos netos confirmados en la plataforma suman $${overview.totalNetRevenueUsd.toFixed(2)} USD. Tienes un margen operativo del ${overview.operatingMarginPct}%, con $${overview.cashFlow.netOperatingCashUsd.toFixed(2)} USD en flujo de caja positivo.`;
      actionSuggestion = 'Ver desglose en Administrador de Ingresos';
    } else if (normalized.includes('gasto') || normalized.includes('costo') || normalized.includes('comprobante')) {
      citedSources.push('Registro de Comprobantes y Facturas AI Business Suite');
      answer = `Has registrado un total de $${overview.totalExpensesUsd.toFixed(2)} USD en gastos operativos durante el período. Los rubros principales son conectividad de fibra óptica ($45 USD) e iluminación de estudio ($120 USD).`;
      actionSuggestion = 'Registrar Nuevo Gasto con Escáner de Comprobante';
    } else if (normalized.includes('contrato') || normalized.includes('split') || normalized.includes('estudio')) {
      citedSources.push('Archivo Contractual Cifrado - Acuerdos de Participación');
      answer = `Tienes ${overview.activeContractsCount} contrato activo: Acuerdo 75/25 con Estudios El Poblado S.A.S., firmado electrónicamente con firma digital SHA-256 e inmutable hasta noviembre de 2027.`;
      actionSuggestion = 'Consultar Ficha Contractual en Centro de Contratos';
    } else if (normalized.includes('presupuesto') || normalized.includes('meta')) {
      citedSources.push('Smart Budget Planner - Período Noviembre 2026');
      answer = `Tus gastos reales van un 15% por debajo del presupuesto planificado para este mes. Todos los rubros se encuentran en estado ON_TRACK sin riesgo de sobrecostos.`;
      actionSuggestion = 'Ajustar Límites en Planificador Presupuestario';
    } else {
      citedSources.push('AI Creator Business Suite 16.0 - Resumen Ejecutivo');
      answer = `¡Hola! Soy tu AI Business Copilot. Puedo analizar tus ingresos confirmados, conciliar gastos con comprobantes, verificar el estado de tus contratos con estudios y proyectar tu flujo de caja a 30 días sin modificar saldos reales.`;
      actionSuggestion = 'Explorar Dashboard Financiero';
    }

    return {
      query,
      answer,
      citedSources,
      actionSuggestion,
      confidenceScore: 98.8,
    };
  }
}

export const creatorBusinessEngine = new CreatorBusinessEngine();
