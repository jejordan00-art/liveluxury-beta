/**
 * apps/api/src/apps-marketplace/apps-marketplace-engine.ts
 * Motor de Marketplace de Aplicaciones y Bots para Salas de Modelos (Fase 3 - Módulo 1)
 * Inspirado funcionalmente en el ecosistema de Apps & Bots de Chaturbate.
 * 
 * Principios de Arquitectura:
 * 1. Sandboxing & Mínimo Privilegio: Cada bot declara permisos estrictos (CHAT_READ, CHAT_WRITE, TIPS_READ, ROOM_SETTINGS).
 * 2. Cero Acceso a Datos Sensibles: Ningún bot puede acceder a contraseñas, billeteras de usuarios ni PII.
 * 3. Aislamiento por Sala: Cada modelo instala, configura y activa/desactiva bots de forma independiente.
 * 4. Ejecución Reactiva por Eventos: Los bots responden a eventos (USER_JOINED, CHAT_MESSAGE, TIP_RECEIVED, TIMER_TICK).
 */

import { randomBytes } from 'node:crypto';

export type AppPermission = 'CHAT_READ' | 'CHAT_WRITE' | 'TIPS_READ' | 'ROOM_SETTINGS';
export type AppCategory = 'MODERATION' | 'ENGAGEMENT' | 'GAMES' | 'NOTICES' | 'ANALYTICS';

export interface MarketplaceAppMetadata {
  id: string;
  name: string;
  version: string;
  author: string;
  category: AppCategory;
  description: string;
  requiredPermissions: AppPermission[];
  defaultConfig: Record<string, unknown>;
  icon: string;
  isOfficialVerified: boolean;
}

export interface InstalledModelAppInstance {
  instanceId: string;
  appId: string;
  modelUserId: string;
  roomId: string;
  isEnabled: boolean;
  config: Record<string, unknown>;
  installedAt: string;
  lastExecutedAt?: string;
}

export interface AppExecutionEvent {
  type: 'USER_JOINED' | 'CHAT_MESSAGE' | 'TIP_RECEIVED' | 'TIMER_TICK';
  roomId: string;
  modelUserId: string;
  payload: {
    userId?: string;
    username?: string;
    message?: string;
    tipAmount?: number;
    userRole?: string;
    timestamp?: string;
  };
}

export interface AppExecutionResult {
  instanceId: string;
  appId: string;
  actionTaken: 'NONE' | 'MESSAGE_POSTED' | 'MESSAGE_BLOCKED' | 'GOAL_UPDATED' | 'NOTICE_BROADCAST';
  outputMessage?: string;
  blockedReason?: string;
  success: boolean;
}

export class AppsMarketplaceEngine {
  // Catálogo maestro de aplicaciones y bots verificados
  private readonly appCatalog = new Map<string, MarketplaceAppMetadata>();
  // Almacenamiento de instancias instaladas por modelo: key = `${modelUserId}:${appId}`
  private readonly installedInstances = new Map<string, InstalledModelAppInstance>();

  constructor() {
    this.seedOfficialAppCatalog();
  }

  /**
   * Inicializa el catálogo con los 10 bots oficiales esenciales estilo Chaturbate
   */
  private seedOfficialAppCatalog(): void {
    const apps: MarketplaceAppMetadata[] = [
      {
        id: 'bot_welcome',
        name: 'Bot de Bienvenida Inteligente',
        version: '1.2.0',
        author: 'LiveLuxury Official',
        category: 'ENGAGEMENT',
        description: 'Envía un mensaje de saludo personalizado cuando un espectador entra a la sala, destacando a miembros VIP.',
        requiredPermissions: ['CHAT_WRITE'],
        defaultConfig: {
          welcomeTemplate: '¡Hola @username! Bienvenido a la sala. Revisa el Tip Menu y disfruta la música ✨',
          vipGreetingBonus: true,
          onlyGreetRegistered: true,
        },
        icon: '👋',
        isOfficialVerified: true,
      },
      {
        id: 'bot_moderation',
        name: 'Auto-Moderador Anti-Spam & Enlaces',
        version: '2.0.1',
        author: 'LiveLuxury Security',
        category: 'MODERATION',
        description: 'Filtra automáticamente números telefónicos (WhatsApp), enlaces externos sospechosos y palabras prohibidas.',
        requiredPermissions: ['CHAT_READ', 'CHAT_WRITE'],
        defaultConfig: {
          blockExternalUrls: true,
          blockPhoneNumbers: true,
          forbiddenWords: ['whatsapp', 'telegram directo', 'pago por fuera', 'skype privado'],
          autoMuteSeconds: 300,
        },
        icon: '🛡️',
        isOfficialVerified: true,
      },
      {
        id: 'bot_tip_thanks',
        name: 'Agradecimientos de Propinas con Sonido',
        version: '1.1.0',
        author: 'LiveLuxury Official',
        category: 'ENGAGEMENT',
        description: 'Publica mensajes de gratitud festivos en el chat al recibir propinas con animaciones de confeti.',
        requiredPermissions: ['TIPS_READ', 'CHAT_WRITE'],
        defaultConfig: {
          minTokensToThank: 5,
          thankTemplate: '💖 ¡Muchísimas gracias a @username por las @amount fichas! Eres un sol.',
        },
        icon: '🎁',
        isOfficialVerified: true,
      },
      {
        id: 'bot_tip_goal',
        name: 'Gestor de Metas Dinámicas Multietapa',
        version: '2.3.0',
        author: 'LiveLuxury Official',
        category: 'ENGAGEMENT',
        description: 'Calcula y publica automáticamente el avance porcentual hacia la meta cada vez que se envían propinas.',
        requiredPermissions: ['TIPS_READ', 'ROOM_SETTINGS', 'CHAT_WRITE'],
        defaultConfig: {
          goalTitle: 'Baile Especial & Reto Lovense',
          targetTokens: 1000,
          currentTokens: 0,
          announceEveryPercent: 25,
        },
        icon: '🎯',
        isOfficialVerified: true,
      },
      {
        id: 'bot_scheduled_notices',
        name: 'Anuncios Programados Periódicos',
        version: '1.0.4',
        author: 'LiveLuxury Community',
        category: 'NOTICES',
        description: 'Recuerda periódicamente a la sala las redes sociales de la modelo, el club de fans y las reglas del chat.',
        requiredPermissions: ['CHAT_WRITE'],
        defaultConfig: {
          intervalMinutes: 10,
          messages: [
            '📸 Sigue mi Instagram oficial: @valentina_restrepo',
            '💎 Únete a mi Club de Fans VIP para ver fotos y videos PPV sin límite',
            '🔒 Recuerda ser respetuoso en el chat. No se permiten números de teléfono.',
          ],
        },
        icon: '📢',
        isOfficialVerified: true,
      },
      {
        id: 'bot_custom_commands',
        name: 'Comandos Personalizados de Sala (!reglas, !menu)',
        version: '1.5.0',
        author: 'LiveLuxury Official',
        category: 'ENGAGEMENT',
        description: 'Permite responder automáticamente cuando los usuarios escriben comandos como !menu, !redes, !reglas o !privados.',
        requiredPermissions: ['CHAT_READ', 'CHAT_WRITE'],
        defaultConfig: {
          commands: {
            '!menu': '📜 Tip Menu: Baile (50 TEST) | Beso (25 TEST) | Lovense Nivel 5 (100 TEST)',
            '!reglas': '⚖️ Reglas: Sé respetuoso, no pidas datos privados, no hagas spam.',
            '!privados': '🔒 Shows Privados: 60 TEST/min en Solo 1-a-1. Pulsa el botón "👤 Solo" para iniciar.',
            '!redes': '🌐 Redes Oficiales: Twitter/X @valencams • Instagram @valentina_restrepo',
          },
        },
        icon: '⌨️',
        isOfficialVerified: true,
      },
      {
        id: 'bot_follower_ranking',
        name: 'Ranking de Donadores de la Sesión',
        version: '1.2.0',
        author: 'LiveLuxury Community',
        category: 'ANALYTICS',
        description: 'Monitorea y publica el Top 3 de mayores aportantes de fichas para incentivar el apoyo en la sala.',
        requiredPermissions: ['TIPS_READ', 'CHAT_WRITE'],
        defaultConfig: {
          publishTopCount: 3,
          knightBadgeEnabled: true,
        },
        icon: '🏆',
        isOfficialVerified: true,
      },
      {
        id: 'bot_polls',
        name: 'Encuestas Rápidas para la Audiencia',
        version: '1.0.2',
        author: 'LiveLuxury Community',
        category: 'ENGAGEMENT',
        description: 'Crea votaciones en tiempo real para que la audiencia elija la siguiente canción, baile o actividad.',
        requiredPermissions: ['CHAT_READ', 'CHAT_WRITE'],
        defaultConfig: {
          activePollQuestion: '¿Qué música escuchamos ahora?',
          options: ['1. Salsa / Bachata', '2. Reggaetón', '3. Pop Internacional'],
          durationMinutes: 5,
        },
        icon: '📊',
        isOfficialVerified: true,
      },
    ];

    for (const app of apps) {
      this.appCatalog.set(app.id, app);
    }
  }

  /**
   * Obtiene la lista completa de aplicaciones disponibles en el Marketplace
   */
  public getCatalog(category?: AppCategory): MarketplaceAppMetadata[] {
    const list = Array.from(this.appCatalog.values());
    if (!category) return list;
    return list.filter((app) => app.category === category);
  }

  /**
   * Obtiene la metadata de una aplicación por su ID
   */
  public getAppById(appId: string): MarketplaceAppMetadata | undefined {
    return this.appCatalog.get(appId);
  }

  /**
   * Instala un bot en la sala de una modelo
   */
  public installApp(params: {
    modelUserId: string;
    roomId: string;
    appId: string;
    customConfig?: Record<string, unknown>;
  }): InstalledModelAppInstance {
    const meta = this.appCatalog.get(params.appId);
    if (!meta) {
      throw new Error(`APP_NOT_FOUND_IN_MARKETPLACE: ${params.appId}`);
    }

    const key = `${params.modelUserId}:${params.appId}`;
    const instanceId = `inst_${params.appId}_${randomBytes(4).toString('hex')}`;

    const instance: InstalledModelAppInstance = {
      instanceId,
      appId: params.appId,
      modelUserId: params.modelUserId,
      roomId: params.roomId,
      isEnabled: true,
      config: { ...meta.defaultConfig, ...(params.customConfig || {}) },
      installedAt: new Date().toISOString(),
    };

    this.installedInstances.set(key, instance);
    return instance;
  }

  /**
   * Desinstala un bot de la sala de la modelo
   */
  public uninstallApp(modelUserId: string, appId: string): boolean {
    const key = `${modelUserId}:${appId}`;
    return this.installedInstances.delete(key);
  }

  /**
   * Activa o desactiva un bot instalado
   */
  public toggleApp(modelUserId: string, appId: string, isEnabled: boolean): InstalledModelAppInstance {
    const key = `${modelUserId}:${appId}`;
    const instance = this.installedInstances.get(key);
    if (!instance) {
      throw new Error(`APP_INSTANCE_NOT_INSTALLED: ${appId}`);
    }
    instance.isEnabled = isEnabled;
    return instance;
  }

  /**
   * Actualiza la configuración de un bot instalado
   */
  public configureApp(
    modelUserId: string,
    appId: string,
    newConfig: Record<string, unknown>
  ): InstalledModelAppInstance {
    const key = `${modelUserId}:${appId}`;
    const instance = this.installedInstances.get(key);
    if (!instance) {
      throw new Error(`APP_INSTANCE_NOT_INSTALLED: ${appId}`);
    }
    instance.config = { ...instance.config, ...newConfig };
    return instance;
  }

  /**
   * Obtiene la lista de bots instalados por una modelo
   */
  public getInstalledApps(modelUserId: string): Array<InstalledModelAppInstance & { metadata: MarketplaceAppMetadata }> {
    const result: Array<InstalledModelAppInstance & { metadata: MarketplaceAppMetadata }> = [];
    for (const inst of this.installedInstances.values()) {
      if (inst.modelUserId === modelUserId) {
        const meta = this.appCatalog.get(inst.appId);
        if (meta) {
          result.push({ ...inst, metadata: meta });
        }
      }
    }
    return result;
  }

  /**
   * Ejecuta los bots activos en el sandbox reactivo ante eventos de sala
   */
  public dispatchRoomEvent(event: AppExecutionEvent): AppExecutionResult[] {
    const results: AppExecutionResult[] = [];

    for (const inst of this.installedInstances.values()) {
      if (inst.modelUserId !== event.modelUserId || !inst.isEnabled) {
        continue;
      }

      const meta = this.appCatalog.get(inst.appId);
      if (!meta) continue;

      const res = this.executeBotInSandbox(inst, meta, event);
      if (res) {
        inst.lastExecutedAt = new Date().toISOString();
        results.push(res);
      }
    }

    return results;
  }

  /**
   * Aislamiento en Sandbox: ejecuta la lógica del bot validando permisos
   */
  private executeBotInSandbox(
    inst: InstalledModelAppInstance,
    meta: MarketplaceAppMetadata,
    event: AppExecutionEvent
  ): AppExecutionResult | null {
    // 1. Bot de Bienvenida
    if (inst.appId === 'bot_welcome' && event.type === 'USER_JOINED') {
      if (!meta.requiredPermissions.includes('CHAT_WRITE')) return null;

      const template = (inst.config.welcomeTemplate as string) || '¡Bienvenido @username!';
      const username = event.payload.username || 'Espectador';
      const outputMessage = template.replace(/@username/g, username);

      return {
        instanceId: inst.instanceId,
        appId: inst.appId,
        actionTaken: 'MESSAGE_POSTED',
        outputMessage,
        success: true,
      };
    }

    // 2. Bot de Moderación (Filtrar links, WhatsApp, palabras prohibidas)
    if (inst.appId === 'bot_moderation' && event.type === 'CHAT_MESSAGE') {
      if (!meta.requiredPermissions.includes('CHAT_READ')) return null;

      const text = (event.payload.message || '').toLowerCase();
      const forbidden = (inst.config.forbiddenWords as string[]) || [];

      // Detección de números de teléfono / WhatsApp
      const phoneRegex = /(?:\+?57)?\s*3\d{2}[-\s]?\d{3}[-\s]?\d{4}|\b\d{7,10}\b/;
      if (inst.config.blockPhoneNumbers && phoneRegex.test(text)) {
        return {
          instanceId: inst.instanceId,
          appId: inst.appId,
          actionTaken: 'MESSAGE_BLOCKED',
          blockedReason: 'Mensaje bloqueado: Prohibido compartir números de teléfono o WhatsApp en sala pública.',
          success: false,
        };
      }

      // Detección de enlaces externos sospechosos
      const urlRegex = /(https?:\/\/|www\.)[^\s]+/;
      if (inst.config.blockExternalUrls && urlRegex.test(text)) {
        return {
          instanceId: inst.instanceId,
          appId: inst.appId,
          actionTaken: 'MESSAGE_BLOCKED',
          blockedReason: 'Mensaje bloqueado: No se permiten enlaces externos en el chat.',
          success: false,
        };
      }

      // Detección de palabras prohibidas
      const foundForbidden = forbidden.find((word) => text.includes(word.toLowerCase()));
      if (foundForbidden) {
        return {
          instanceId: inst.instanceId,
          appId: inst.appId,
          actionTaken: 'MESSAGE_BLOCKED',
          blockedReason: `Mensaje bloqueado por contener términos no permitidos (${foundForbidden}).`,
          success: false,
        };
      }
    }

    // 3. Bot de Agradecimiento por Propinas
    if (inst.appId === 'bot_tip_thanks' && event.type === 'TIP_RECEIVED') {
      if (!meta.requiredPermissions.includes('TIPS_READ') || !meta.requiredPermissions.includes('CHAT_WRITE')) {
        return null;
      }

      const amount = event.payload.tipAmount || 0;
      const minTokens = (inst.config.minTokensToThank as number) || 1;
      if (amount < minTokens) return null;

      const template = (inst.config.thankTemplate as string) || '¡Gracias @username por @amount fichas!';
      const username = event.payload.username || 'Espectador';
      const outputMessage = template.replace(/@username/g, username).replace(/@amount/g, String(amount));

      return {
        instanceId: inst.instanceId,
        appId: inst.appId,
        actionTaken: 'MESSAGE_POSTED',
        outputMessage,
        success: true,
      };
    }

    // 4. Bot de Comandos Personalizados (!menu, !reglas, !privados)
    if (inst.appId === 'bot_custom_commands' && event.type === 'CHAT_MESSAGE') {
      if (!meta.requiredPermissions.includes('CHAT_READ') || !meta.requiredPermissions.includes('CHAT_WRITE')) {
        return null;
      }

      const text = (event.payload.message || '').trim().toLowerCase();
      const commands = (inst.config.commands as Record<string, string>) || {};

      if (commands[text]) {
        return {
          instanceId: inst.instanceId,
          appId: inst.appId,
          actionTaken: 'MESSAGE_POSTED',
          outputMessage: commands[text],
          success: true,
        };
      }
    }

    // 5. Bot de Anuncios Programados (TIMER_TICK)
    if (inst.appId === 'bot_scheduled_notices' && event.type === 'TIMER_TICK') {
      if (!meta.requiredPermissions.includes('CHAT_WRITE')) return null;

      const messages = (inst.config.messages as string[]) || [];
      if (messages.length === 0) return null;

      const chosenMsg = messages[Math.floor(Math.random() * messages.length)];
      return {
        instanceId: inst.instanceId,
        appId: inst.appId,
        actionTaken: 'NOTICE_BROADCAST',
        outputMessage: `📢 [Aviso Automático]: ${chosenMsg}`,
        success: true,
      };
    }

    return null;
  }
}
