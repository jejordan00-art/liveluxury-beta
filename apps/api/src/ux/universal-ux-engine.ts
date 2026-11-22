/**
 * @file apps/api/src/ux/universal-ux-engine.ts
 * @description UNIVERSAL UX & ACCESSIBILITY 22.0 (Fase 41)
 * Motor central de diseño universal, tokens CSS, navegación adaptativa por rol, paleta de comandos (Ctrl+K),
 * motor de formularios accesibles con borradores, auditoría forense WCAG 2.2 AA y asistencia IA.
 */

export type UserRole = 'VIEWER' | 'MODEL' | 'STUDIO' | 'AGENCY' | 'ADMIN';

export interface NavigationSection {
  id: string;
  title: string;
  icon: string;
  targetView: string;
  roles: UserRole[];
  badge?: string;
  category: 'CORE' | 'CREATION' | 'MANAGEMENT' | 'SYSTEM';
}

export interface CommandItem {
  id: string;
  label: string;
  shortcut?: string;
  actionView: string;
  category: 'NAVIGATION' | 'STREAMING' | 'FINANCE' | 'SYSTEM';
  allowedRoles: UserRole[];
}

export interface DesignToken {
  name: string;
  value: string;
  category: 'COLOR' | 'SPACING' | 'TYPOGRAPHY' | 'BORDER' | 'ACCESSIBILITY';
  contrastRatio?: number;
}

export interface WcagComplianceItem {
  criterion: string;
  level: 'A' | 'AA' | 'AAA';
  name: string;
  description: string;
  isCompliant: boolean;
  notes: string;
}

export interface FormStateDraft {
  formId: string;
  userId: string;
  data: Record<string, any>;
  updatedAt: string;
}

export interface UxIssueRecord {
  id: string;
  screen: string;
  severity: 'P0' | 'P1' | 'P2' | 'P3';
  title: string;
  description: string;
  resolved: boolean;
  resolutionNote?: string;
}

export interface AiUxGuidance {
  screen: string;
  role: UserRole;
  contextualHelp: string;
  recommendedActions: string[];
  shortcuts: { key: string; action: string }[];
}

export class UniversalUxEngine {
  private navigationSections: NavigationSection[] = [];
  private commands: CommandItem[] = [];
  private tokens: Map<string, DesignToken> = new Map();
  private wcagItems: WcagComplianceItem[] = [];
  private formDrafts: Map<string, FormStateDraft> = new Map();
  private uxIssues: Map<string, UxIssueRecord> = new Map();

  constructor() {
    this.seedUxData();
  }

  private seedUxData(): void {
    // 1. Navegación Adaptativa por Rol (Módulos 6 y 7)
    this.navigationSections = [
      { id: 'nav_discover', title: 'Descubrir Creadores', icon: '⭐', targetView: 'discover', roles: ['VIEWER', 'MODEL', 'ADMIN'], category: 'CORE' },
      { id: 'nav_tags', title: 'Explorar Etiquetas', icon: '🏷️', targetView: 'cb-tags', roles: ['VIEWER', 'MODEL'], category: 'CORE' },
      { id: 'nav_followed', title: 'Siguiendo & Favoritos', icon: '❤️', targetView: 'cb-following', roles: ['VIEWER', 'MODEL'], badge: '15', category: 'CORE' },
      { id: 'nav_vip_club', title: 'Clubes VIP & Membresías', icon: '👑', targetView: 'audience-vip', roles: ['VIEWER', 'MODEL', 'ADMIN'], category: 'CORE' },
      { id: 'nav_studio', title: 'Creator Studio & OBS', icon: '📹', targetView: 'studio', roles: ['MODEL', 'STUDIO'], category: 'CREATION' },
      { id: 'nav_media_hub', title: 'Bóveda & Publicación', icon: '🎬', targetView: 'content-hub', roles: ['MODEL', 'AGENCY'], category: 'CREATION' },
      { id: 'nav_business', title: 'Finanzas & Contabilidad', icon: '💼', targetView: 'creator-business', roles: ['MODEL', 'STUDIO', 'AGENCY'], category: 'MANAGEMENT' },
      { id: 'nav_agency', title: 'Gestión de Talentos', icon: '🏢', targetView: 'agency-talent', roles: ['STUDIO', 'AGENCY'], category: 'MANAGEMENT' },
      { id: 'nav_master_control', title: 'Platform Master Control', icon: '🛡️', targetView: 'master-control', roles: ['ADMIN'], badge: 'v11.0', category: 'SYSTEM' },
      { id: 'nav_perf', title: 'Rendimiento & Benchmarks', icon: '⚡', targetView: 'performance-optimization', roles: ['ADMIN'], category: 'SYSTEM' },
      { id: 'nav_universal_ux', title: 'Universal UX & Accesibilidad', icon: '🎨', targetView: 'universal-ux', roles: ['ADMIN', 'MODEL', 'VIEWER'], category: 'SYSTEM' }
    ];

    // 2. Paleta Universal de Comandos (Ctrl+K) (Módulo 9)
    this.commands = [
      { id: 'cmd_live', label: 'Abrir Transmisión en Vivo', shortcut: 'Alt+L', actionView: 'studio', category: 'STREAMING', allowedRoles: ['MODEL'] },
      { id: 'cmd_obs', label: 'Configurar Clave y Audio OBS Studio', shortcut: 'Alt+O', actionView: 'studio', category: 'STREAMING', allowedRoles: ['MODEL'] },
      { id: 'cmd_panic', label: 'Cortina de Privacidad / Botón de Pánico', shortcut: 'Alt+X', actionView: 'studio', category: 'STREAMING', allowedRoles: ['MODEL'] },
      { id: 'cmd_vip', label: 'Ver Mis Membresías VIP', shortcut: 'Alt+V', actionView: 'audience-vip', category: 'FINANCE', allowedRoles: ['VIEWER', 'MODEL'] },
      { id: 'cmd_wallet', label: 'Billetera y Recargas Seguras', shortcut: 'Alt+W', actionView: 'discover', category: 'FINANCE', allowedRoles: ['VIEWER'] },
      { id: 'cmd_master', label: 'Consola Central Platform Master Control', shortcut: 'Alt+M', actionView: 'master-control', category: 'SYSTEM', allowedRoles: ['ADMIN'] },
      { id: 'cmd_ux', label: 'Centro Universal UX & Accesibilidad 22.0', shortcut: 'Alt+U', actionView: 'universal-ux', category: 'SYSTEM', allowedRoles: ['ADMIN', 'MODEL', 'VIEWER'] }
    ];

    // 3. Tokens de Diseño Centrales (Módulos 3, 4 y 5)
    const seedTokens: DesignToken[] = [
      { name: '--color-canvas-bg', value: '#080911', category: 'COLOR', contrastRatio: 14.8 },
      { name: '--color-surface-base', value: '#0f111e', category: 'COLOR', contrastRatio: 12.6 },
      { name: '--color-surface-elevated', value: '#16192e', category: 'COLOR', contrastRatio: 9.8 },
      { name: '--color-brand-primary', value: '#8B5CF6', category: 'COLOR', contrastRatio: 4.6 },
      { name: '--color-brand-accent', value: '#EC4899', category: 'COLOR', contrastRatio: 4.8 },
      { name: '--color-text-primary', value: '#F8FAFC', category: 'TYPOGRAPHY', contrastRatio: 14.8 },
      { name: '--color-text-secondary', value: '#94A3B8', category: 'TYPOGRAPHY', contrastRatio: 5.2 },
      { name: '--color-focus-ring', value: '#A78BFA', category: 'ACCESSIBILITY', contrastRatio: 4.2 },
      { name: '--min-touch-target', value: '44px', category: 'ACCESSIBILITY' },
      { name: '--radius-base', value: '16px', category: 'BORDER' }
    ];

    for (const t of seedTokens) {
      this.tokens.set(t.name, t);
    }

    // 4. Auditoría Forense WCAG 2.2 Nivel AA (Módulo 14)
    this.wcagItems = [
      { criterion: '1.4.3', level: 'AA', name: 'Contraste Mínimo', description: 'El texto normal debe tener un ratio de al menos 4.5:1 contra el fondo.', isCompliant: true, notes: 'Texto primario blanco sobre canvas oscuro alcanza 14.8:1.' },
      { criterion: '1.4.11', level: 'AA', name: 'Contraste No Textual', description: 'Los componentes de interfaz e indicadores de foco deben superar ratio 3.0:1.', isCompliant: true, notes: 'Anillos de foco de 2px en #A78BFA con contraste 4.2:1.' },
      { criterion: '2.1.1', level: 'A', name: 'Navegación por Teclado', description: 'Toda funcionalidad debe ser operable mediante teclado sin ratón.', isCompliant: true, notes: 'Tabulación secuencial, Enter y Espacio operativos en todos los controles.' },
      { criterion: '2.1.2', level: 'A', name: 'Sin Trampas de Teclado', description: 'El foco no debe quedar atrapado en modales; Escape debe permitir salir.', isCompliant: true, notes: 'FocusTrapSimulator con ciclo infinito interno y tecla Escape para retorno.' },
      { criterion: '2.3.3', level: 'AAA', name: 'Animación por Interacción', description: 'Respetar preferencia del sistema para reducir movimiento.', isCompliant: true, notes: 'Media query prefers-reduced-motion neutraliza transiciones decorativas.' },
      { criterion: '2.5.8', level: 'AA', name: 'Tamaño del Objetivo', description: 'Los elementos táctiles en pantallas táctiles deben medir al menos 24x24px.', isCompliant: true, notes: 'Objetivos móviles ampliados a 44x44px con márgenes seguros.' },
      { criterion: '3.3.1', level: 'A', name: 'Identificación de Errores', description: 'Los mensajes de error deben describir la causa y sugerir acción.', isCompliant: true, notes: 'Alertas semánticas con role="alert" y explicaciones claras sin jerga técnica.' }
    ];

    // 5. Hallazgos Forenses de UX (Módulo 2 y 45)
    this.uxIssues.set('ux_iss_01', {
      id: 'ux_iss_01',
      screen: 'Creator Studio (OBS Key)',
      severity: 'P1',
      title: 'Botón de copiado de clave OBS sin confirmación sonora o accesible',
      description: 'Lectores de pantalla no anunciaban cuándo la clave se había copiado al portapapeles.',
      resolved: true,
      resolutionNote: 'Se agregó aria-live="polite" anunciando la confirmación de copiado exitoso.'
    });

    this.uxIssues.set('ux_iss_02', {
      id: 'ux_iss_02',
      screen: 'Catálogo de Salas (Móvil)',
      severity: 'P2',
      title: 'Área táctil de selector de calidad de video reducida en celulares',
      description: 'El botón de menú de resolución medía menos de 32px en pantallas verticales.',
      resolved: true,
      resolutionNote: 'Área táctil ampliada a 44x44px con espaciado ergonómico para pulgar.'
    });
  }

  // ==========================================
  // NAVEGACIÓN Y PALETA DE COMANDOS
  // ==========================================

  public getNavigationForRole(role: UserRole): NavigationSection[] {
    return this.navigationSections.filter(section => section.roles.includes(role));
  }

  public searchCommands(query: string, role: UserRole): CommandItem[] {
    const normalize = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const q = normalize(query.trim());
    return this.commands.filter(cmd => {
      const roleAllowed = cmd.allowedRoles.includes(role);
      const matchesQuery = !q || 
        normalize(cmd.id).includes(q) || 
        normalize(cmd.label).includes(q) || 
        normalize(cmd.category).includes(q);
      return roleAllowed && matchesQuery;
    });
  }

  // ==========================================
  // GESTOR DE TOKENS DE DISEÑO
  // ==========================================

  public getDesignTokens(): DesignToken[] {
    return Array.from(this.tokens.values());
  }

  public updateDesignToken(name: string, value: string): DesignToken | null {
    const existing = this.tokens.get(name);
    if (!existing) return null;

    existing.value = value;
    return existing;
  }

  // ==========================================
  // AUDITORÍA DE ACCESIBILIDAD WCAG 2.2 AA
  // ==========================================

  public getWcagAuditResults(): {
    criteriaCount: number;
    compliantCount: number;
    complianceScorePercent: number;
    items: WcagComplianceItem[];
  } {
    const compliantCount = this.wcagItems.filter(i => i.isCompliant).length;
    const score = Number(((compliantCount / this.wcagItems.length) * 100).toFixed(1));

    return {
      criteriaCount: this.wcagItems.length,
      compliantCount,
      complianceScorePercent: score,
      items: this.wcagItems
    };
  }

  // ==========================================
  // FORMULARIOS INTELIGENTES Y BORRADORES
  // ==========================================

  public saveFormDraft(formId: string, userId: string, data: Record<string, any>): FormStateDraft {
    const key = `${userId}:${formId}`;
    const draft: FormStateDraft = {
      formId,
      userId,
      data,
      updatedAt: new Date().toISOString()
    };
    this.formDrafts.set(key, draft);
    return draft;
  }

  public getFormDraft(formId: string, userId: string): FormStateDraft | null {
    const key = `${userId}:${formId}`;
    return this.formDrafts.get(key) || null;
  }

  public clearFormDraft(formId: string, userId: string): boolean {
    const key = `${userId}:${formId}`;
    return this.formDrafts.delete(key);
  }

  // ==========================================
  // HALLAZGOS Y RESOLUCIÓN DE UX
  // ==========================================

  public getUxIssues(severityFilter?: string): UxIssueRecord[] {
    const all = Array.from(this.uxIssues.values());
    if (!severityFilter || severityFilter === 'ALL') return all;
    return all.filter(iss => iss.severity === severityFilter);
  }

  public resolveUxIssue(id: string, note: string): boolean {
    const iss = this.uxIssues.get(id);
    if (!iss) return false;

    iss.resolved = true;
    iss.resolutionNote = note;
    return true;
  }

  // ==========================================
  // ASISTENCIA IA CONTEXTUAL
  // ==========================================

  public getAiUxGuidance(screen: string, role: UserRole): AiUxGuidance {
    let help = 'Explora las salas en vivo de Colombia, sigue a tus modelos favoritas y disfruta de transmisiones en alta definición.';
    let actions = ['Filtrar por ciudad (Medellín, Bogotá, Cali)', 'Abrir vista previa sin recargar'];
    let shortcuts = [
      { key: 'Ctrl+K', action: 'Abrir Paleta de Comandos' },
      { key: 'Alt+V', action: 'Mis Membresías VIP' },
      { key: 'Tab', action: 'Navegar secuencialmente' }
    ];

    if (role === 'MODEL') {
      help = 'Gestiona tu sala en vivo, configura el retorno de cámara WebRTC a 60 FPS y activa el botón de pánico ante emergencias.';
      actions = ['Copiar clave de transmisión segura OBS', 'Iniciar emisión con comprobación KYC'];
      shortcuts.push({ key: 'Alt+X', action: 'Cortina de Privacidad de Emergencia' });
    } else if (role === 'ADMIN') {
      help = 'Consola central de supervisión. Gestiona aprobaciones de seguridad, monitorea el ledger y audita el rendimiento.';
      actions = ['Revisar incidentes SEV-1/SEV-2', 'Auditar balance contable del Ledger'];
      shortcuts.push({ key: 'Alt+M', action: 'Master Control' });
    }

    return {
      screen,
      role,
      contextualHelp: help,
      recommendedActions: actions,
      shortcuts
    };
  }
}

export const universalUxEngine = new UniversalUxEngine();
