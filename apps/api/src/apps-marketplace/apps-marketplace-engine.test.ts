/**
 * apps/api/src/apps-marketplace/apps-marketplace-engine.test.ts
 * Pruebas unitarias completas del Motor de Marketplace de Aplicaciones y Bots (Fase 3 - Módulo 1)
 */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { AppsMarketplaceEngine } from './apps-marketplace-engine.ts';

describe('AppsMarketplaceEngine (Fase 3 - Módulo 1: Apps & Bots Marketplace)', () => {
  const engine = new AppsMarketplaceEngine();
  const modelUserId = 'usr_model_valentina_01';
  const roomId = 'room_valentina_live';

  test('1. Consulta del catálogo oficial con 8 bots esenciales y categorización', () => {
    const catalog = engine.getCatalog();
    assert.ok(catalog.length >= 8, `Catálogo debe contener al menos 8 bots oficiales (tiene ${catalog.length})`);

    const welcomeBot = catalog.find((b) => b.id === 'bot_welcome');
    assert.ok(welcomeBot, 'Debe existir bot_welcome');
    assert.equal(welcomeBot?.isOfficialVerified, true);
    assert.deepEqual(welcomeBot?.requiredPermissions, ['CHAT_WRITE']);

    const modBot = catalog.find((b) => b.id === 'bot_moderation');
    assert.ok(modBot, 'Debe existir bot_moderation');
    assert.deepEqual(modBot?.requiredPermissions, ['CHAT_READ', 'CHAT_WRITE']);

    const filteredMod = engine.getCatalog('MODERATION');
    assert.ok(filteredMod.some((b) => b.id === 'bot_moderation'));
    assert.ok(!filteredMod.some((b) => b.id === 'bot_welcome'));
  });

  test('2. Instalación de bot en la sala de la modelo con sandbox de configuración', () => {
    const installed = engine.installApp({
      modelUserId,
      roomId,
      appId: 'bot_welcome',
      customConfig: {
        welcomeTemplate: '💎 ¡Bienvenido @username a mi sala VIP! Pide tu canción.',
      },
    });

    assert.ok(installed.instanceId.startsWith('inst_bot_welcome_'));
    assert.equal(installed.appId, 'bot_welcome');
    assert.equal(installed.modelUserId, modelUserId);
    assert.equal(installed.roomId, roomId);
    assert.equal(installed.isEnabled, true);
    assert.equal(installed.config.welcomeTemplate, '💎 ¡Bienvenido @username a mi sala VIP! Pide tu canción.');

    const list = engine.getInstalledApps(modelUserId);
    assert.equal(list.length, 1);
    assert.equal(list[0].appId, 'bot_welcome');
    assert.equal(list[0].metadata.name, 'Bot de Bienvenida Inteligente');
  });

  test('3. Reacción a evento USER_JOINED por el bot de bienvenida', () => {
    const results = engine.dispatchRoomEvent({
      type: 'USER_JOINED',
      roomId,
      modelUserId,
      payload: {
        userId: 'usr_viewer_carlos',
        username: 'CarlosBogota',
      },
    });

    assert.equal(results.length, 1);
    assert.equal(results[0].appId, 'bot_welcome');
    assert.equal(results[0].actionTaken, 'MESSAGE_POSTED');
    assert.ok(results[0].outputMessage?.includes('CarlosBogota'));
    assert.ok(results[0].outputMessage?.includes('mi sala VIP'));
  });

  test('4. Auto-moderación bloquea números telefónicos de Colombia / WhatsApp', () => {
    // Instalar bot de moderación
    engine.installApp({
      modelUserId,
      roomId,
      appId: 'bot_moderation',
    });

    // Mensaje malicioso con teléfono
    const resultsPhone = engine.dispatchRoomEvent({
      type: 'CHAT_MESSAGE',
      roomId,
      modelUserId,
      payload: {
        userId: 'usr_spammer',
        username: 'SpamBoy',
        message: 'Escríbeme al WhatsApp 310 456 7890 para privado barato',
      },
    });

    const modResult = resultsPhone.find((r) => r.appId === 'bot_moderation');
    assert.ok(modResult, 'El bot de moderación debe evaluar el mensaje');
    assert.equal(modResult?.actionTaken, 'MESSAGE_BLOCKED');
    assert.equal(modResult?.success, false);
    assert.ok(modResult?.blockedReason?.includes('números de teléfono'));
  });

  test('5. Auto-moderación bloquea URLs externas y términos prohibidos', () => {
    // URL externa
    const resultsUrl = engine.dispatchRoomEvent({
      type: 'CHAT_MESSAGE',
      roomId,
      modelUserId,
      payload: {
        userId: 'usr_phisher',
        username: 'ScamMaster',
        message: 'Miren las fotos gratis en https://sitio-malicioso.com/valen',
      },
    });

    const modResultUrl = resultsUrl.find((r) => r.appId === 'bot_moderation');
    assert.equal(modResultUrl?.actionTaken, 'MESSAGE_BLOCKED');
    assert.ok(modResultUrl?.blockedReason?.includes('enlaces externos'));

    // Término prohibido
    const resultsWord = engine.dispatchRoomEvent({
      type: 'CHAT_MESSAGE',
      roomId,
      modelUserId,
      payload: {
        userId: 'usr_direct',
        username: 'DirectGuy',
        message: 'Hagamos el pago por fuera para evitar la comisión',
      },
    });

    const modResultWord = resultsWord.find((r) => r.appId === 'bot_moderation');
    assert.equal(modResultWord?.actionTaken, 'MESSAGE_BLOCKED');
    assert.ok(modResultWord?.blockedReason?.includes('pago por fuera'));
  });

  test('6. Bot de agradecimiento por propinas y meta de sala', () => {
    engine.installApp({
      modelUserId,
      roomId,
      appId: 'bot_tip_thanks',
      customConfig: {
        minTokensToThank: 10,
        thankTemplate: '🎉 @username mil gracias por esas @amount fichas de oro!',
      },
    });

    // Propina menor al umbral -> no agradece
    const lowTipResults = engine.dispatchRoomEvent({
      type: 'TIP_RECEIVED',
      roomId,
      modelUserId,
      payload: {
        userId: 'usr_viewer_small',
        username: 'SmallTipper',
        tipAmount: 5,
      },
    });
    assert.ok(!lowTipResults.some((r) => r.appId === 'bot_tip_thanks'));

    // Propina mayor o igual al umbral -> agradece
    const tipResults = engine.dispatchRoomEvent({
      type: 'TIP_RECEIVED',
      roomId,
      modelUserId,
      payload: {
        userId: 'usr_viewer_vip',
        username: 'DonadorVIP',
        tipAmount: 50,
      },
    });

    const thanksResult = tipResults.find((r) => r.appId === 'bot_tip_thanks');
    assert.ok(thanksResult);
    assert.equal(thanksResult?.actionTaken, 'MESSAGE_POSTED');
    assert.ok(thanksResult?.outputMessage?.includes('DonadorVIP'));
    assert.ok(thanksResult?.outputMessage?.includes('50 fichas'));
  });

  test('7. Comandos interactivos de sala (!menu, !reglas)', () => {
    engine.installApp({
      modelUserId,
      roomId,
      appId: 'bot_custom_commands',
    });

    const menuResults = engine.dispatchRoomEvent({
      type: 'CHAT_MESSAGE',
      roomId,
      modelUserId,
      payload: {
        userId: 'usr_viewer',
        username: 'ViewerCurioso',
        message: '!menu',
      },
    });

    const commandRes = menuResults.find((r) => r.appId === 'bot_custom_commands');
    assert.ok(commandRes);
    assert.equal(commandRes?.actionTaken, 'MESSAGE_POSTED');
    assert.ok(commandRes?.outputMessage?.includes('Tip Menu:'));

    const rulesResults = engine.dispatchRoomEvent({
      type: 'CHAT_MESSAGE',
      roomId,
      modelUserId,
      payload: {
        userId: 'usr_viewer',
        username: 'ViewerCurioso',
        message: '!reglas',
      },
    });

    const rulesRes = rulesResults.find((r) => r.appId === 'bot_custom_commands');
    assert.ok(rulesRes);
    assert.ok(rulesRes?.outputMessage?.includes('Sé respetuoso'));
  });

  test('8. Anuncios programados en TIMER_TICK', () => {
    engine.installApp({
      modelUserId,
      roomId,
      appId: 'bot_scheduled_notices',
    });

    const tickResults = engine.dispatchRoomEvent({
      type: 'TIMER_TICK',
      roomId,
      modelUserId,
      payload: {},
    });

    const noticeRes = tickResults.find((r) => r.appId === 'bot_scheduled_notices');
    assert.ok(noticeRes);
    assert.equal(noticeRes?.actionTaken, 'NOTICE_BROADCAST');
    assert.ok(noticeRes?.outputMessage?.includes('[Aviso Automático]'));
  });

  test('9. Toggle de activación, reconfiguración y desinstalación', () => {
    // Desactivar temporalmente el bot de bienvenida
    const toggledOff = engine.toggleApp(modelUserId, 'bot_welcome', false);
    assert.equal(toggledOff.isEnabled, false);

    // Evento no debe disparar acción de bot desactivado
    const resultsInactive = engine.dispatchRoomEvent({
      type: 'USER_JOINED',
      roomId,
      modelUserId,
      payload: { username: 'NewUser' },
    });
    assert.ok(!resultsInactive.some((r) => r.appId === 'bot_welcome'));

    // Reconfiguración dinámica
    const updated = engine.configureApp(modelUserId, 'bot_custom_commands', {
      commands: { '!promo': '🔥 20% de descuento en suscripción mensual' },
    });
    assert.equal((updated.config.commands as any)['!promo'], '🔥 20% de descuento en suscripción mensual');

    // Desinstalación
    const uninstalled = engine.uninstallApp(modelUserId, 'bot_welcome');
    assert.equal(uninstalled, true);
    assert.equal(engine.getInstalledApps(modelUserId).some((a) => a.appId === 'bot_welcome'), false);
  });
});
