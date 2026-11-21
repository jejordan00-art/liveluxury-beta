/**
 * apps/api/src/creator-os/creator-os-engine.test.ts
 * Suite de Pruebas Unitarias para CREATOR OS 6.0
 * Fase 25: Sistema Operativo Web, Window Manager, Workspaces Inteligentes y Agentes de IA
 */

import { describe, it } from 'node:test';
import assert from 'node:assert';
import { CreatorOsEngine } from './creator-os-engine.ts';

describe('Fase 25: Creator OS 6.0 & Intelligent Workspace', () => {
  const engine = new CreatorOsEngine('test_creator_os_secret_v6');
  const testModel = 'usr_valeria_model_kyc';
  const testStudio = 'usr_studio_admin_medellin';

  it('1. getAvailableAppsForRole debe retornar el catálogo de apps filtrado por RBAC', () => {
    const modelApps = engine.getAvailableAppsForRole('MODEL');
    const studioApps = engine.getAvailableAppsForRole('STUDIO');

    assert.strictEqual(modelApps.length, 15, 'Las modelos deben tener acceso a 15 de las 16 apps');
    assert.strictEqual(studioApps.length, 16, 'Los estudios deben tener acceso a las 16 apps');

    // Comprobar que Studio Operations no está disponible para MODEL
    const studioOpForModel = modelApps.find(a => a.id === 'studio-operations');
    assert.strictEqual(studioOpForModel, undefined);

    const studioOpForStudio = studioApps.find(a => a.id === 'studio-operations');
    assert.ok(studioOpForStudio);
  });

  it('2. getDesktopState debe retornar el estado integral del escritorio con workspaces y configuración', () => {
    const state = engine.getDesktopState(testModel, 'MODEL');

    assert.ok(state.workspaces.length >= 3);
    assert.strictEqual(state.activeWorkspaceId, 'ws_production');
    assert.ok(state.openWindows.length >= 2);
    assert.strictEqual(state.settings.wallpaper, 'MIDNIGHT_LUXURY_VIOLET');
    assert.strictEqual(state.notificationsCount >= 1, true);
  });

  it('3. openWindow debe abrir una aplicación autorizada con dimensiones y zIndex inicial', () => {
    const window = engine.openWindow(testModel, 'MODEL', 'financial-center');

    assert.ok(window.id.startsWith('win_financial-center_'));
    assert.strictEqual(window.state, 'OPEN');
    assert.strictEqual(window.width, 880);
    assert.strictEqual(window.height, 580);
    assert.ok(window.zIndex > 100);
  });

  it('4. openWindow debe bloquear a MODEL de abrir apps de STUDIO con ACCESS_DENIED (Regla 5 & Módulo 4)', () => {
    assert.throws(() => {
      engine.openWindow(testModel, 'MODEL', 'studio-operations');
    }, /ACCESS_DENIED/);
  });

  it('5. openWindow debe enfocar y restaurar ventana existente sin duplicarla', () => {
    const win1 = engine.openWindow(testModel, 'MODEL', 'creator-calendar');
    const initialZIndex = win1.zIndex;
    engine.minimizeWindow(testModel, win1.id);

    // Re-abrir la misma app debe restaurarla y subir el zIndex
    const win2 = engine.openWindow(testModel, 'MODEL', 'creator-calendar');
    assert.strictEqual(win1.id, win2.id);
    assert.strictEqual(win2.state, 'OPEN');
    assert.ok(win2.zIndex > initialZIndex);
  });

  it('6. closeWindow debe marcar la ventana como CLOSED', () => {
    const win = engine.openWindow(testModel, 'MODEL', 'ai-copilot');
    engine.closeWindow(testModel, win.id);

    const desktop = engine.getDesktopState(testModel, 'MODEL');
    const closedInActive = desktop.openWindows.find(w => w.id === win.id);
    assert.strictEqual(closedInActive, undefined);
  });

  it('7. minimizeWindow y maximizeWindow deben alternar estados de ventana y restaurar bounds', () => {
    const win = engine.openWindow(testModel, 'MODEL', 'media-studio');
    const origWidth = win.width;
    const origHeight = win.height;

    // Minimizar
    const minWin = engine.minimizeWindow(testModel, win.id);
    assert.strictEqual(minWin.state, 'MINIMIZED');

    // Maximizar
    const maxWin = engine.maximizeWindow(testModel, win.id);
    assert.strictEqual(maxWin.state, 'MAXIMIZED');
    assert.strictEqual(maxWin.width, 1920);

    // Restaurar a tamaño original
    const restoredWin = engine.maximizeWindow(testModel, win.id);
    assert.strictEqual(restoredWin.state, 'OPEN');
    assert.strictEqual(restoredWin.width, origWidth);
    assert.strictEqual(restoredWin.height, origHeight);
  });

  it('8. moveResizeWindow debe actualizar posición respetando límites mínimos de seguridad', () => {
    const win = engine.openWindow(testModel, 'MODEL', 'streaming-studio');
    
    // Intentar achicar por debajo del mínimo (minWidth: 480)
    const resized = engine.moveResizeWindow(testModel, win.id, {
      x: 100,
      y: 120,
      width: 200, // Menor que 480
      height: 200 // Menor que 360
    });

    assert.strictEqual(resized.x, 100);
    assert.strictEqual(resized.y, 120);
    assert.strictEqual(resized.width, 480, 'Debe forzar minWidth de 480');
    assert.strictEqual(resized.height, 360, 'Debe forzar minHeight de 360');
  });

  it('9. switchWorkspace debe conmutar el espacio de trabajo activo preservando ventanas', () => {
    const ws = engine.switchWorkspace(testModel, 'ws_media');
    assert.strictEqual(ws.id, 'ws_media');

    const state = engine.getDesktopState(testModel, 'MODEL');
    assert.strictEqual(state.activeWorkspaceId, 'ws_media');

    // Regresar al workspace de producción
    engine.switchWorkspace(testModel, 'ws_production');
  });

  it('10. updateDesktopSettings debe actualizar preferencias visuales persistentes', () => {
    const updated = engine.updateDesktopSettings(testModel, {
      wallpaper: 'CYBER_NEON_DARK',
      accentColor: '#EC4899',
      dockPosition: 'LEFT'
    });

    assert.strictEqual(updated.wallpaper, 'CYBER_NEON_DARK');
    assert.strictEqual(updated.accentColor, '#EC4899');
    assert.strictEqual(updated.dockPosition, 'LEFT');
  });

  it('11. executeCopilotCommand debe procesar comandos de lenguaje natural y abrir apps', () => {
    const res = engine.executeCopilotCommand(testModel, 'MODEL', 'Quiero iniciar mi stream y abrir OBS');
    assert.strictEqual(res.intent, 'LAUNCH_LIVE_PRODUCTION');
    assert.ok(res.openedAppIds.includes('streaming-studio'));
    assert.ok(res.openedAppIds.includes('obs-control'));
    assert.ok(res.suggestedActions.length >= 2);
  });

  it('12. createCalendarEvent y getUserCalendarEvents deben registrar y consultar eventos', () => {
    const event = engine.createCalendarEvent(testModel, {
      title: 'Show Privado VIP Aniversario',
      category: 'VIP_SHOW',
      startAt: new Date(Date.now() + 3600000).toISOString(),
      endAt: new Date(Date.now() + 7200000).toISOString(),
      description: 'Show reservado 1-a-1 con cliente habitual',
      reminderMinutesBefore: 15
    });

    assert.ok(event.id.startsWith('evt_'));
    const all = engine.getUserCalendarEvents(testModel);
    assert.ok(all.some(e => e.id === event.id));
  });

  it('13. createTask y getUserTasks deben registrar tareas personales', () => {
    const task = engine.createTask(testModel, {
      title: 'Configurar nuevo micrófono HyperX QuadCast',
      description: 'Ajustar ganancia y filtro de ruido',
      priority: 'HIGH',
      completed: false
    });

    assert.ok(task.id.startsWith('task_'));
    const tasks = engine.getUserTasks(testModel);
    assert.ok(tasks.some(t => t.id === task.id));
  });

  it('14. registerVirtualFile y getUserFiles deben gestionar archivos aislados', () => {
    const file = engine.registerVirtualFile(testModel, {
      name: 'sesion_playa_barranquilla.cr3',
      path: '/RAW/sesion_playa_barranquilla.cr3',
      sizeBytes: 42000000,
      mimeType: 'image/x-canon-cr3',
      isRaw: true
    });

    assert.ok(file.id.startsWith('file_'));
    const files = engine.getUserFiles(testModel);
    assert.ok(files.some(f => f.id === file.id));
  });

  it('15. getUserNotifications y markNotificationAsRead deben gestionar alertas del sistema', () => {
    const notifs = engine.getUserNotifications(testModel);
    assert.ok(notifs.length >= 1);

    const first = notifs[0];
    engine.markNotificationAsRead(testModel, first.id);
    assert.strictEqual(first.read, true);
  });
});
