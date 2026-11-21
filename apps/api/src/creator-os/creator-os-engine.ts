/**
 * apps/api/src/creator-os/creator-os-engine.ts
 * CREATOR OS 6.0: INTELLIGENT WORKSPACE
 * Sistema Operativo Web, Escritorio Profesional, Window Manager, Aplicaciones Integradas,
 * Workspaces Inteligentes y Agente de IA para Modelos, Estudios y Administradores.
 * 
 * Fase 25: Creator OS 6.0 para LiveLuxury Colombia
 * 
 * Reglas del Agente:
 * - Regla 1: Solo Fase 25.
 * - Regla 4: Experiencia premium para creadoras y espectadores.
 * - Regla 5: Backend valida sesiones, roles RBAC, propiedad de sala, edad 18+ y ledger.
 * - Regla 7: Operaciones de tokens seguras en sandbox (TEST tokens), sin dinero real ni cobros involuntarios.
 * - Regla 8: Pruebas unitarias reales con cálculos y validaciones exactas.
 */

import { createHmac, randomBytes, createHash } from 'node:crypto';

// ==========================================
// 1. TIPOS Y CONTRATOS DE APLICACIONES Y OS
// ==========================================

export type AppCategory =
  | 'PRODUCTION'
  | 'CREATIVE'
  | 'BUSINESS'
  | 'COMMUNICATION'
  | 'PRODUCTIVITY'
  | 'SYSTEM';

export type UserRole = 'VIEWER' | 'MODEL' | 'STUDIO' | 'MONITOR' | 'ADMIN';

export interface OsAppDefinition {
  id: string;
  name: string;
  category: AppCategory;
  icon: string;
  description: string;
  allowedRoles: UserRole[];
  defaultWidth: number;
  defaultHeight: number;
  minWidth: number;
  minHeight: number;
  isCoreApp: boolean;
  version: string;
}

export type WindowState = 'OPEN' | 'MINIMIZED' | 'MAXIMIZED' | 'CLOSED';

export interface OsWindow {
  id: string;
  appId: string;
  title: string;
  icon: string;
  state: WindowState;
  x: number;
  y: number;
  width: number;
  height: number;
  prevBounds?: { x: number; y: number; width: number; height: number };
  zIndex: number;
  isPinned: boolean;
  workspaceId: string;
  openedAt: string;
  focusedAt: string;
}

export interface OsWorkspace {
  id: string;
  name: string;
  icon: string;
  description: string;
  isDefault: boolean;
  windows: OsWindow[];
}

export interface OsDesktopSettings {
  wallpaper: 'MIDNIGHT_LUXURY_VIOLET' | 'CYBER_NEON_DARK' | 'OBSIDIAN_MINIMAL' | 'COLOMBIAN_GOLD_VELVET';
  accentColor: string;
  dockPosition: 'BOTTOM' | 'LEFT';
  highContrast: boolean;
  reducedMotion: boolean;
  iconSize: 'SMALL' | 'MEDIUM' | 'LARGE';
}

export interface OsTask {
  id: string;
  userId: string;
  title: string;
  description: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  completed: boolean;
  dueDate?: string;
  assignedStudioId?: string;
  createdAt: string;
}

export interface OsCalendarEvent {
  id: string;
  userId: string;
  title: string;
  category: 'STREAM' | 'VIP_SHOW' | 'STUDIO_SHIFT' | 'MAINTENANCE' | 'PROMO';
  startAt: string;
  endAt: string;
  description: string;
  reminderMinutesBefore: number;
}

export interface OsVirtualFile {
  id: string;
  userId: string;
  name: string;
  path: string;
  sizeBytes: number;
  mimeType: string;
  isRaw: boolean;
  uploadedAt: string;
}

export interface OsNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  category: 'STREAM' | 'PAYMENT' | 'HARDWARE' | 'COMMUNITY' | 'SECURITY';
  read: boolean;
  timestamp: string;
  targetAppId?: string;
}

// ==========================================
// CLASE PRINCIPAL: CREATOR OS 6.0 ENGINE
// ==========================================

export class CreatorOsEngine {
  private readonly secretKey: string;

  // Catálogo de 16 aplicaciones del sistema
  private appRegistry: Map<string, OsAppDefinition> = new Map();

  // Estado del escritorio por usuario (userId -> data)
  private userWorkspaces: Map<string, OsWorkspace[]> = new Map();
  private userActiveWorkspaceId: Map<string, string> = new Map();
  private userSettings: Map<string, OsDesktopSettings> = new Map();
  private userTasks: Map<string, OsTask[]> = new Map();
  private userCalendarEvents: Map<string, OsCalendarEvent[]> = new Map();
  private userFiles: Map<string, OsVirtualFile[]> = new Map();
  private userNotifications: Map<string, OsNotification[]> = new Map();

  // Contador global de z-index para gestión de foco
  private zIndexCounter = 100;

  constructor(secretKey: string = process.env.APP_SECRET || 'liveluxury_creator_os_secret_v6') {
    this.secretKey = secretKey;
    this.registerCoreApps();
    this.initializeDefaultData();
  }

  // 1. Registro de las 16 Aplicaciones Oficiales de Creator OS 6.0
  private registerCoreApps(): void {
    const apps: OsAppDefinition[] = [
      {
        id: 'streaming-studio',
        name: 'Streaming Studio',
        category: 'PRODUCTION',
        icon: '📡',
        description: 'Producción en vivo WebRTC 60 FPS, retorno de cámara y telemetría',
        allowedRoles: ['MODEL', 'STUDIO', 'ADMIN'],
        defaultWidth: 920,
        defaultHeight: 620,
        minWidth: 480,
        minHeight: 360,
        isCoreApp: true,
        version: '6.0.0'
      },
      {
        id: 'obs-control',
        name: 'OBS Studio Control',
        category: 'PRODUCTION',
        icon: '🎬',
        description: 'Conmutador de escenas OBS WebSocket v5, audio y overlays transparentes',
        allowedRoles: ['MODEL', 'STUDIO', 'ADMIN'],
        defaultWidth: 840,
        defaultHeight: 540,
        minWidth: 450,
        minHeight: 320,
        isCoreApp: true,
        version: '6.0.0'
      },
      {
        id: 'media-studio',
        name: 'AI Media Studio',
        category: 'CREATIVE',
        icon: '🎨',
        description: 'Editor fotográfico RAW Canon/Sony/Nikon, editor de video y marcas de agua',
        allowedRoles: ['MODEL', 'STUDIO', 'ADMIN'],
        defaultWidth: 960,
        defaultHeight: 640,
        minWidth: 500,
        minHeight: 380,
        isCoreApp: true,
        version: '6.0.0'
      },
      {
        id: 'financial-center',
        name: 'Financial Center',
        category: 'BUSINESS',
        icon: '💎',
        description: 'Libro mayor de ingresos, billetera de tokens, liquidaciones 15/30 y retiros',
        allowedRoles: ['MODEL', 'STUDIO', 'ADMIN'],
        defaultWidth: 880,
        defaultHeight: 580,
        minWidth: 460,
        minHeight: 340,
        isCoreApp: true,
        version: '6.0.0'
      },
      {
        id: 'ai-copilot',
        name: 'Creator AI Copilot',
        category: 'PRODUCTIVITY',
        icon: '🤖',
        description: 'Asistente de IA integrado para comandos, borradores y diagnósticos técnicos',
        allowedRoles: ['MODEL', 'STUDIO', 'ADMIN'],
        defaultWidth: 520,
        defaultHeight: 640,
        minWidth: 380,
        minHeight: 400,
        isCoreApp: true,
        version: '6.0.0'
      },
      {
        id: 'communication',
        name: 'Communication Center',
        category: 'COMMUNICATION',
        icon: '💬',
        description: 'Mensajería privada Whispers E2EE, traductor multilingüe y comunidades VIP',
        allowedRoles: ['MODEL', 'STUDIO', 'ADMIN'],
        defaultWidth: 860,
        defaultHeight: 560,
        minWidth: 440,
        minHeight: 320,
        isCoreApp: true,
        version: '6.0.0'
      },
      {
        id: 'creator-calendar',
        name: 'Creator Calendar',
        category: 'PRODUCTIVITY',
        icon: '📅',
        description: 'Agenda de eventos especiales, shows programados y turnos de estudio',
        allowedRoles: ['MODEL', 'STUDIO', 'ADMIN'],
        defaultWidth: 800,
        defaultHeight: 540,
        minWidth: 420,
        minHeight: 300,
        isCoreApp: true,
        version: '6.0.0'
      },
      {
        id: 'live-interaction',
        name: 'Live Interaction 5.0',
        category: 'PRODUCTION',
        icon: '⚡',
        description: 'Automatizaciones visuales, dispositivos IoT, encuestas y metas colectivas',
        allowedRoles: ['MODEL', 'STUDIO', 'ADMIN'],
        defaultWidth: 900,
        defaultHeight: 600,
        minWidth: 480,
        minHeight: 360,
        isCoreApp: true,
        version: '6.0.0'
      },
      {
        id: 'model-analytics',
        name: 'Model Analytics',
        category: 'BUSINESS',
        icon: '📈',
        description: 'Métricas de audiencia, picos de retención, palabras clave y horarios estelares',
        allowedRoles: ['MODEL', 'STUDIO', 'ADMIN'],
        defaultWidth: 840,
        defaultHeight: 560,
        minWidth: 450,
        minHeight: 320,
        isCoreApp: false,
        version: '6.0.0'
      },
      {
        id: 'community-manager',
        name: 'Community Manager',
        category: 'COMMUNICATION',
        icon: '👑',
        description: 'Club de fans mensual, publicaciones exclusivas, encuestas y niveles VIP',
        allowedRoles: ['MODEL', 'STUDIO', 'ADMIN'],
        defaultWidth: 780,
        defaultHeight: 520,
        minWidth: 420,
        minHeight: 300,
        isCoreApp: false,
        version: '6.0.0'
      },
      {
        id: 'content-manager',
        name: 'Content Manager',
        category: 'CREATIVE',
        icon: '📂',
        description: 'Catálogo de galerías PPV, paquetes de fotos protegidos y derechos de autor',
        allowedRoles: ['MODEL', 'STUDIO', 'ADMIN'],
        defaultWidth: 800,
        defaultHeight: 530,
        minWidth: 420,
        minHeight: 300,
        isCoreApp: false,
        version: '6.0.0'
      },
      {
        id: 'file-manager',
        name: 'Smart File Manager',
        category: 'PRODUCTIVITY',
        icon: '📁',
        description: 'Explorador de archivos seguro, carpetas privadas y almacenamiento segregado',
        allowedRoles: ['MODEL', 'STUDIO', 'ADMIN'],
        defaultWidth: 760,
        defaultHeight: 500,
        minWidth: 400,
        minHeight: 280,
        isCoreApp: true,
        version: '6.0.0'
      },
      {
        id: 'task-manager',
        name: 'Task Manager',
        category: 'PRODUCTIVITY',
        icon: '✅',
        description: 'Gestor de tareas profesionales, prioridades, fechas límite y colaboración',
        allowedRoles: ['MODEL', 'STUDIO', 'ADMIN'],
        defaultWidth: 680,
        defaultHeight: 480,
        minWidth: 380,
        minHeight: 280,
        isCoreApp: false,
        version: '6.0.0'
      },
      {
        id: 'notification-center',
        name: 'Notifications OS',
        category: 'SYSTEM',
        icon: '🔔',
        description: 'Bandeja central de notificaciones filtrables, pagos y alertas de sala',
        allowedRoles: ['MODEL', 'STUDIO', 'ADMIN'],
        defaultWidth: 540,
        defaultHeight: 460,
        minWidth: 360,
        minHeight: 280,
        isCoreApp: true,
        version: '6.0.0'
      },
      {
        id: 'security-center',
        name: 'Security & Sessions',
        category: 'SYSTEM',
        icon: '🔒',
        description: 'Control de sesiones activas, geobloqueo Colombia y botón de pánico de sala',
        allowedRoles: ['MODEL', 'STUDIO', 'ADMIN'],
        defaultWidth: 720,
        defaultHeight: 500,
        minWidth: 400,
        minHeight: 300,
        isCoreApp: true,
        version: '6.0.0'
      },
      {
        id: 'studio-operations',
        name: 'Studio Enterprise ERP',
        category: 'BUSINESS',
        icon: '🏢',
        description: 'Administración de sedes, turnos, cuartos de streaming, contratos y monitores',
        allowedRoles: ['STUDIO', 'ADMIN'], // Exclusivo para estudios y administradores
        defaultWidth: 940,
        defaultHeight: 620,
        minWidth: 500,
        minHeight: 380,
        isCoreApp: false,
        version: '6.0.0'
      }
    ];

    for (const app of apps) {
      this.appRegistry.set(app.id, app);
    }
  }

  // 2. Inicialización de Datos Predeterminados
  private initializeDefaultData(): void {
    const defaultModel = 'usr_valeria_model_kyc';

    // Workspaces iniciales para la modelo
    const workspaces: OsWorkspace[] = [
      {
        id: 'ws_production',
        name: 'Producción en Vivo',
        icon: '🎥',
        description: 'Streaming WebRTC, OBS Studio, chat en vivo y dispositivo Lovense',
        isDefault: true,
        windows: [
          {
            id: 'win_stream_01',
            appId: 'streaming-studio',
            title: 'Streaming Studio',
            icon: '📡',
            state: 'OPEN',
            x: 40,
            y: 40,
            width: 720,
            height: 480,
            zIndex: 101,
            isPinned: true,
            workspaceId: 'ws_production',
            openedAt: new Date().toISOString(),
            focusedAt: new Date().toISOString()
          },
          {
            id: 'win_chat_02',
            appId: 'communication',
            title: 'Communication Center',
            icon: '💬',
            state: 'OPEN',
            x: 780,
            y: 40,
            width: 480,
            height: 520,
            zIndex: 102,
            isPinned: false,
            workspaceId: 'ws_production',
            openedAt: new Date().toISOString(),
            focusedAt: new Date().toISOString()
          }
        ]
      },
      {
        id: 'ws_media',
        name: 'Edición Multimedia',
        icon: '🎨',
        description: 'Revelado RAW, editor de video y catálogo de contenidos',
        isDefault: false,
        windows: []
      },
      {
        id: 'ws_finances',
        name: 'Finanzas & Liquidaciones',
        icon: '💎',
        description: 'Libro mayor de propinas, comisiones y calendario de pagos',
        isDefault: false,
        windows: []
      }
    ];

    this.userWorkspaces.set(defaultModel, workspaces);
    this.userActiveWorkspaceId.set(defaultModel, 'ws_production');

    this.userSettings.set(defaultModel, {
      wallpaper: 'MIDNIGHT_LUXURY_VIOLET',
      accentColor: '#8B5CF6',
      dockPosition: 'BOTTOM',
      highContrast: false,
      reducedMotion: false,
      iconSize: 'MEDIUM'
    });

    // Tareas iniciales
    this.userTasks.set(defaultModel, [
      {
        id: 'task_01',
        userId: defaultModel,
        title: 'Verificar iluminación Key Light para show 21:00 COT',
        description: 'Ajustar temperatura a 4500K y brillo al 80%',
        priority: 'HIGH',
        completed: true,
        dueDate: new Date().toISOString(),
        createdAt: new Date().toISOString()
      },
      {
        id: 'task_02',
        userId: defaultModel,
        title: 'Revelar sesión fotográfica RAW (12 fotos DNG)',
        description: 'Exportar para Club de Fans VIP con marca de agua dinámica',
        priority: 'MEDIUM',
        completed: false,
        dueDate: new Date(Date.now() + 86400000).toISOString(),
        createdAt: new Date().toISOString()
      }
    ]);

    // Calendario inicial
    this.userCalendarEvents.set(defaultModel, [
      {
        id: 'evt_01',
        userId: defaultModel,
        title: 'Show Especial de Salsa en Vivo 🇨🇴',
        category: 'STREAM',
        startAt: new Date(Date.now() + 7200000).toISOString(),
        endAt: new Date(Date.now() + 14400000).toISOString(),
        description: 'Transmisión estelar con meta de 500 tokens para baile exclusivo',
        reminderMinutesBefore: 30
      }
    ]);

    // Archivos virtuales iniciales
    this.userFiles.set(defaultModel, [
      {
        id: 'file_01',
        userId: defaultModel,
        name: 'sesion_bogota_01.cr3',
        path: '/RAW/sesion_bogota_01.cr3',
        sizeBytes: 34500000,
        mimeType: 'image/x-canon-cr3',
        isRaw: true,
        uploadedAt: new Date().toISOString()
      },
      {
        id: 'file_02',
        userId: defaultModel,
        name: 'portada_club_fans.png',
        path: '/Publicaciones/portada_club_fans.png',
        sizeBytes: 2840000,
        mimeType: 'image/png',
        isRaw: false,
        uploadedAt: new Date().toISOString()
      }
    ]);

    // Notificaciones iniciales
    this.userNotifications.set(defaultModel, [
      {
        id: 'notif_01',
        userId: defaultModel,
        title: 'Propina Confirmada en Ledger',
        message: '@camilo_cali envió 50 TEST tokens en sala pública.',
        category: 'PAYMENT',
        read: false,
        timestamp: new Date().toISOString(),
        targetAppId: 'financial-center'
      },
      {
        id: 'notif_02',
        userId: defaultModel,
        title: 'OBS Studio Conectado',
        message: 'Sesión OBS v5 loopback 127.0.0.1:4455 activa a 60 FPS.',
        category: 'HARDWARE',
        read: true,
        timestamp: new Date().toISOString(),
        targetAppId: 'obs-control'
      }
    ]);
  }

  // ==========================================
  // MÓDULO 1 & 4: APP REGISTRY & LAUNCHER
  // ==========================================

  public getAvailableAppsForRole(role: UserRole): OsAppDefinition[] {
    return Array.from(this.appRegistry.values()).filter(app => 
      app.allowedRoles.includes(role)
    );
  }

  public getAppDefinition(appId: string): OsAppDefinition {
    const app = this.appRegistry.get(appId);
    if (!app) {
      throw new Error(`APP_NOT_FOUND: La aplicación ${appId} no existe en Creator OS.`);
    }
    return app;
  }

  // ==========================================
  // MÓDULO 2 & 6: WINDOW MANAGER & WORKSPACES
  // ==========================================

  public getDesktopState(userId: string, role: UserRole): {
    activeWorkspaceId: string;
    workspaces: OsWorkspace[];
    openWindows: OsWindow[];
    settings: OsDesktopSettings;
    availableApps: OsAppDefinition[];
    notificationsCount: number;
  } {
    let workspaces = this.userWorkspaces.get(userId);
    if (!workspaces) {
      // Inicializar workspaces para nuevos usuarios
      workspaces = [
        {
          id: 'ws_default',
          name: 'Principal',
          icon: '💻',
          description: 'Espacio de trabajo principal',
          isDefault: true,
          windows: []
        }
      ];
      this.userWorkspaces.set(userId, workspaces);
      this.userActiveWorkspaceId.set(userId, 'ws_default');
    }

    const activeWsId = this.userActiveWorkspaceId.get(userId) || workspaces[0].id;
    const currentWs = workspaces.find(w => w.id === activeWsId) || workspaces[0];

    const settings = this.userSettings.get(userId) || {
      wallpaper: 'MIDNIGHT_LUXURY_VIOLET',
      accentColor: '#8B5CF6',
      dockPosition: 'BOTTOM',
      highContrast: false,
      reducedMotion: false,
      iconSize: 'MEDIUM'
    };

    const notifications = this.userNotifications.get(userId) || [];
    const unreadCount = notifications.filter(n => !n.read).length;

    return {
      activeWorkspaceId: activeWsId,
      workspaces,
      openWindows: currentWs.windows.filter(w => w.state !== 'CLOSED'),
      settings,
      availableApps: this.getAvailableAppsForRole(role),
      notificationsCount: unreadCount
    };
  }

  public openWindow(userId: string, role: UserRole, appId: string, customWorkspaceId?: string): OsWindow {
    const app = this.getAppDefinition(appId);

    // Regla 5 & Módulo 4: RBAC estricto
    if (!app.allowedRoles.includes(role)) {
      throw new Error(`ACCESS_DENIED: Su rol (${role}) no tiene autorización para abrir la aplicación "${app.name}".`);
    }

    const workspaces = this.userWorkspaces.get(userId) || [];
    const activeWsId = customWorkspaceId || this.userActiveWorkspaceId.get(userId) || (workspaces[0] ? workspaces[0].id : 'ws_default');
    const ws = workspaces.find(w => w.id === activeWsId);

    if (!ws) {
      throw new Error(`WORKSPACE_NOT_FOUND: No se encontró el espacio de trabajo ${activeWsId}.`);
    }

    // Si la ventana ya existe en el workspace, enfocarla y restaurarla
    let existingWindow = ws.windows.find(w => w.appId === appId && w.state !== 'CLOSED');
    if (existingWindow) {
      existingWindow.state = existingWindow.state === 'MINIMIZED' ? 'OPEN' : existingWindow.state;
      existingWindow.zIndex = ++this.zIndexCounter;
      existingWindow.focusedAt = new Date().toISOString();
      return existingWindow;
    }

    // Calcular posición en cascada para no solapar perfectamente
    const openCount = ws.windows.filter(w => w.state === 'OPEN').length;
    const cascadeOffset = (openCount % 6) * 30;

    const newWindow: OsWindow = {
      id: `win_${appId}_${randomBytes(2).toString('hex')}`,
      appId,
      title: app.name,
      icon: app.icon,
      state: 'OPEN',
      x: Math.max(20, 60 + cascadeOffset),
      y: Math.max(20, 60 + cascadeOffset),
      width: app.defaultWidth,
      height: app.defaultHeight,
      zIndex: ++this.zIndexCounter,
      isPinned: false,
      workspaceId: activeWsId,
      openedAt: new Date().toISOString(),
      focusedAt: new Date().toISOString()
    };

    ws.windows.push(newWindow);
    return newWindow;
  }

  public closeWindow(userId: string, windowId: string): void {
    const workspaces = this.userWorkspaces.get(userId) || [];
    for (const ws of workspaces) {
      const win = ws.windows.find(w => w.id === windowId);
      if (win) {
        win.state = 'CLOSED';
        return;
      }
    }
  }

  public minimizeWindow(userId: string, windowId: string): OsWindow {
    const win = this.findWindow(userId, windowId);
    win.state = 'MINIMIZED';
    return win;
  }

  public maximizeWindow(userId: string, windowId: string): OsWindow {
    const win = this.findWindow(userId, windowId);
    if (win.state === 'MAXIMIZED') {
      // Restaurar bounds previos
      if (win.prevBounds) {
        win.x = win.prevBounds.x;
        win.y = win.prevBounds.y;
        win.width = win.prevBounds.width;
        win.height = win.prevBounds.height;
      }
      win.state = 'OPEN';
    } else {
      // Guardar bounds previos y maximizar
      win.prevBounds = { x: win.x, y: win.y, width: win.width, height: win.height };
      win.x = 0;
      win.y = 0;
      win.width = 1920;
      win.height = 1080;
      win.state = 'MAXIMIZED';
    }
    win.zIndex = ++this.zIndexCounter;
    win.focusedAt = new Date().toISOString();
    return win;
  }

  public moveResizeWindow(
    userId: string,
    windowId: string,
    bounds: { x?: number; y?: number; width?: number; height?: number }
  ): OsWindow {
    const win = this.findWindow(userId, windowId);
    const app = this.getAppDefinition(win.appId);

    // Protección: no permitir mover ventana completamente fuera de la pantalla
    if (bounds.x !== undefined) win.x = Math.max(-win.width + 100, Math.min(bounds.x, 1800));
    if (bounds.y !== undefined) win.y = Math.max(0, Math.min(bounds.y, 900));

    // Respetar dimensiones mínimas definidas en AppDefinition
    if (bounds.width !== undefined) win.width = Math.max(app.minWidth, bounds.width);
    if (bounds.height !== undefined) win.height = Math.max(app.minHeight, bounds.height);

    win.zIndex = ++this.zIndexCounter;
    win.focusedAt = new Date().toISOString();
    return win;
  }

  public focusWindow(userId: string, windowId: string): OsWindow {
    const win = this.findWindow(userId, windowId);
    if (win.state === 'MINIMIZED') {
      win.state = 'OPEN';
    }
    win.zIndex = ++this.zIndexCounter;
    win.focusedAt = new Date().toISOString();
    return win;
  }

  public switchWorkspace(userId: string, workspaceId: string): OsWorkspace {
    const workspaces = this.userWorkspaces.get(userId) || [];
    const targetWs = workspaces.find(w => w.id === workspaceId);
    if (!targetWs) {
      throw new Error(`WORKSPACE_NOT_FOUND: El espacio de trabajo ${workspaceId} no existe.`);
    }

    this.userActiveWorkspaceId.set(userId, workspaceId);
    return targetWs;
  }

  public updateDesktopSettings(userId: string, settings: Partial<OsDesktopSettings>): OsDesktopSettings {
    const current = this.userSettings.get(userId) || {
      wallpaper: 'MIDNIGHT_LUXURY_VIOLET',
      accentColor: '#8B5CF6',
      dockPosition: 'BOTTOM',
      highContrast: false,
      reducedMotion: false,
      iconSize: 'MEDIUM'
    };

    const updated: OsDesktopSettings = { ...current, ...settings };
    this.userSettings.set(userId, updated);
    return updated;
  }

  // ==========================================
  // MÓDULO 13 & 18: AI COPILOT & COMMAND PALETTE
  // ==========================================

  public executeCopilotCommand(
    userId: string,
    role: UserRole,
    prompt: string
  ): {
    intent: string;
    actionTaken: string;
    openedAppIds: string[];
    suggestedActions: string[];
  } {
    const lower = prompt.toLowerCase();
    const openedAppIds: string[] = [];

    // Intención 1: Streaming y Producción en Vivo
    if (lower.includes('stream') || lower.includes('transmit') || lower.includes('obs') || lower.includes('vivo')) {
      const win1 = this.openWindow(userId, role, 'streaming-studio');
      const win2 = this.openWindow(userId, role, 'obs-control');
      openedAppIds.push(win1.appId, win2.appId);
      return {
        intent: 'LAUNCH_LIVE_PRODUCTION',
        actionTaken: 'Abrí Streaming Studio y OBS Studio Control en tu espacio de trabajo.',
        openedAppIds,
        suggestedActions: [
          'Verificar conexión loopback con OBS v5',
          'Comprobar micrófono vocal e iluminación'
        ]
      };
    }

    // Intención 2: Finanzas y Liquidaciones
    if (lower.includes('dinero') || lower.includes('finanz') || lower.includes('ingreso') || lower.includes('token') || lower.includes('pago')) {
      const win = this.openWindow(userId, role, 'financial-center');
      openedAppIds.push(win.appId);
      return {
        intent: 'LAUNCH_FINANCES',
        actionTaken: 'Abrí el Financial Center para revisar tus balances y liquidaciones.',
        openedAppIds,
        suggestedActions: [
          'Consultar liquidación del 15 o fin de mes',
          'Ver desglose de propinas del show anterior'
        ]
      };
    }

    // Intención 3: Edición Multimedia RAW y Video
    if (lower.includes('foto') || lower.includes('media') || lower.includes('raw') || lower.includes('video') || lower.includes('edit')) {
      const win = this.openWindow(userId, role, 'media-studio');
      openedAppIds.push(win.appId);
      return {
        intent: 'LAUNCH_MEDIA_STUDIO',
        actionTaken: 'Abrí AI Media Studio Pro para edición no destructiva de fotografías y video.',
        openedAppIds,
        suggestedActions: [
          'Aplicar preset de color cálido colombiano',
          'Exportar paquete protegido con marca de agua'
        ]
      };
    }

    // Intención 4: Calendario y Eventos
    if (lower.includes('calendario') || lower.includes('evento') || lower.includes('agenda') || lower.includes('programa')) {
      const win = this.openWindow(userId, role, 'creator-calendar');
      openedAppIds.push(win.appId);
      return {
        intent: 'LAUNCH_CALENDAR',
        actionTaken: 'Abrí Creator Calendar para gestionar tu agenda de transmisiones.',
        openedAppIds,
        suggestedActions: [
          'Programar show temático en franja estelar (21:00 COT)',
          'Configurar recordatorio de 30 minutos'
        ]
      };
    }

    // Intención general por defecto
    return {
      intent: 'GENERAL_ASSISTANCE',
      actionTaken: `Entendido: "${prompt}". Puedes pedirme abrir aplicaciones, programar eventos o consultar estadísticas.`,
      openedAppIds: [],
      suggestedActions: [
        'Abre mi calendario y el panel de transmisiones',
        'Muéstrame mis ingresos y liquidaciones',
        'Abre el editor de fotos y mi biblioteca'
      ]
    };
  }

  // ==========================================
  // MÓDULO 11 & 15: TASKS & CALENDAR
  // ==========================================

  public createCalendarEvent(userId: string, eventData: Omit<OsCalendarEvent, 'id' | 'userId'>): OsCalendarEvent {
    const newEvent: OsCalendarEvent = {
      ...eventData,
      id: `evt_${Date.now()}_${randomBytes(2).toString('hex')}`,
      userId
    };

    const events = this.userCalendarEvents.get(userId) || [];
    events.push(newEvent);
    this.userCalendarEvents.set(userId, events);

    return newEvent;
  }

  public getUserCalendarEvents(userId: string): OsCalendarEvent[] {
    return this.userCalendarEvents.get(userId) || [];
  }

  public createTask(userId: string, taskData: Omit<OsTask, 'id' | 'userId' | 'createdAt'>): OsTask {
    const newTask: OsTask = {
      ...taskData,
      id: `task_${Date.now()}_${randomBytes(2).toString('hex')}`,
      userId,
      createdAt: new Date().toISOString()
    };

    const tasks = this.userTasks.get(userId) || [];
    tasks.push(newTask);
    this.userTasks.set(userId, tasks);

    return newTask;
  }

  public getUserTasks(userId: string): OsTask[] {
    return this.userTasks.get(userId) || [];
  }

  // ==========================================
  // MÓDULO 12: SMART FILE MANAGER
  // ==========================================

  public getUserFiles(userId: string): OsVirtualFile[] {
    return this.userFiles.get(userId) || [];
  }

  public registerVirtualFile(userId: string, fileData: Omit<OsVirtualFile, 'id' | 'userId' | 'uploadedAt'>): OsVirtualFile {
    const newFile: OsVirtualFile = {
      ...fileData,
      id: `file_${Date.now()}_${randomBytes(2).toString('hex')}`,
      userId,
      uploadedAt: new Date().toISOString()
    };

    const files = this.userFiles.get(userId) || [];
    files.push(newFile);
    this.userFiles.set(userId, files);

    return newFile;
  }

  // ==========================================
  // MÓDULO 16: NOTIFICATIONS
  // ==========================================

  public getUserNotifications(userId: string): OsNotification[] {
    return this.userNotifications.get(userId) || [];
  }

  public markNotificationAsRead(userId: string, notificationId: string): void {
    const notifs = this.userNotifications.get(userId) || [];
    const notif = notifs.find(n => n.id === notificationId);
    if (notif) notif.read = true;
  }

  // Helper para buscar ventana activa
  private findWindow(userId: string, windowId: string): OsWindow {
    const workspaces = this.userWorkspaces.get(userId) || [];
    for (const ws of workspaces) {
      const win = ws.windows.find(w => w.id === windowId);
      if (win) return win;
    }
    throw new Error(`WINDOW_NOT_FOUND: Ventana ${windowId} no encontrada.`);
  }
}
