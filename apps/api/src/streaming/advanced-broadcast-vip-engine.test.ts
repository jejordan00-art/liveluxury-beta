/**
 * apps/api/src/streaming/advanced-broadcast-vip-engine.test.ts
 * Pruebas obligatorias para:
 * - Calidad real de cámara de modelos y reproductor adaptativo de espectadores
 * - Ventana flotante (PiP), minimizar y pantalla completa sin desconexión
 * - Conexión OBS Studio / RTMPS / WHIP, rotación de claves y bloqueo de sesiones simultáneas
 * - Buscador y moderación de etiquetas (límite 10, bloqueo de tags prohibidos)
 * - Colores VIP temporales (vigencia 30 días, renovación, vencimiento, reembolsos y privacidad financiera)
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { AdvancedBroadcastAndVipEngine } from './advanced-broadcast-vip-engine.ts';

describe('Mejoras Avanzadas de Transmisión, OBS, Calidad Adaptativa, Etiquetas y Colores VIP 30 Días', () => {
  it('1. configura cámara de modelo sin inventar resoluciones superiores al hardware y ajusta calidad adaptativa para espectadores', () => {
    const engine = new AdvancedBroadcastAndVipEngine();

    // Si la cámara física soporta máximo 1080p y pide 4K, se limita a la capacidad real (1080p)
    const modelCfg = engine.configureModelBroadcast({
      creatorUserId: 'usr_model_valentina',
      sourceMode: 'BROWSER_WEBRTC',
      requestedResolution: '4K',
      maxHardwareResolution: '1080p',
      fps: 60,
      bitrateKbps: 5000
    });
    assert.equal(modelCfg.effectiveResolution, '1080p');
    assert.equal(modelCfg.fps, 60);

    // Espectador con red estable recibe 1080p y no ve opciones 4K inexistentes
    const viewerStable = engine.configureViewerPlayback({
      viewerUserId: 'usr_viewer_01',
      roomId: 'room_valentina',
      creatorUserId: 'usr_model_valentina',
      selectedQuality: 'AUTO',
      packetLossPct: 0.5,
      rttMs: 110
    });
    assert.equal(viewerStable.effectiveQuality, '1080p');
    assert.equal(viewerStable.availableQualities.includes('4K'), false);

    // Ante red inestable (pérdida > 5%), reduce automáticamente la calidad a 480p sin cortar la sala
    const viewerUnstable = engine.configureViewerPlayback({
      viewerUserId: 'usr_viewer_01',
      roomId: 'room_valentina',
      creatorUserId: 'usr_model_valentina',
      selectedQuality: 'AUTO',
      packetLossPct: 8.2,
      rttMs: 420,
      windowMode: 'PIP_FLOATING'
    });
    assert.equal(viewerUnstable.effectiveQuality, '480p');
    assert.equal(viewerUnstable.networkStability, 'DOWNGRADED_AUTO');
    assert.equal(viewerUnstable.windowMode, 'PIP_FLOATING');
  });

  it('2. gestiona conexión OBS Studio, oculta la clave por defecto, revoca al regenerar e impide sesiones simultáneas no autorizadas', () => {
    const engine = new AdvancedBroadcastAndVipEngine();

    const gen1 = engine.generateOrRotateObsStreamKey({
      creatorUserId: 'usr_model_valentina',
      sourceMode: 'OBS_STUDIO'
    });

    assert.ok(gen1.credentials.streamKeyMasked.includes('••••••••'));
    assert.equal(gen1.credentials.keyVersion, 1);

    // Conectar OBS con clave válida mantiene activos chat y propinas
    const connected = engine.authenticateObsPublish({
      creatorUserId: 'usr_model_valentina',
      providedStreamKey: gen1.rawStreamKeyOnce,
      encoderSessionId: 'obs_session_A'
    });
    assert.equal(connected.connectionStatus, 'CONNECTED_STREAMING');
    assert.equal(connected.telemetry.chatAndTipsActive, true);

    // Bloquea intento de transmisión simultánea desde otra sesión no autorizada
    assert.throws(() => {
      engine.authenticateObsPublish({
        creatorUserId: 'usr_model_valentina',
        providedStreamKey: gen1.rawStreamKeyOnce,
        encoderSessionId: 'obs_session_HACKER'
      });
    }, /SIMULTANEOUS_STREAM_SESSION_REJECTED/);

    // Regenerar clave revoca inmediatamente la clave anterior
    const gen2 = engine.generateOrRotateObsStreamKey({
      creatorUserId: 'usr_model_valentina',
      sourceMode: 'OBS_STUDIO'
    });
    assert.equal(gen2.credentials.keyVersion, 2);

    assert.throws(() => {
      engine.authenticateObsPublish({
        creatorUserId: 'usr_model_valentina',
        providedStreamKey: gen1.rawStreamKeyOnce,
        encoderSessionId: 'obs_session_A'
      });
    }, /INVALID_OR_REVOKED_STREAM_KEY/);
  });

  it('3. modera etiquetas de modelos (máximo 10, bloquea tags prohibidos) y filtra búsqueda combinada con autocompletado', () => {
    const engine = new AdvancedBroadcastAndVipEngine();

    // Rechaza etiquetas prohibidas o engañosas
    assert.throws(() => {
      engine.updateModelTags('usr_model_valentina', ['español', 'whatsapp', 'baile']);
    }, /PROHIBITED_OR_MISLEADING_TAG:whatsapp/);

    // Rechaza si supera el límite de 10 etiquetas
    assert.throws(() => {
      engine.updateModelTags('usr_model_valentina', [
        't1', 't2', 't3', 't4', 't5', 't6', 't7', 't8', 't9', 't10', 't11'
      ]);
    }, /MAX_TAGS_EXCEEDED_LIMIT_10/);

    // Búsqueda combinada por etiqueta #baile + calidad mínima 1080p + en vivo
    const search = engine.searchModelsByTags({
      tags: ['baile'],
      country: 'CO',
      onlyLive: true,
      minQuality: '1080p',
      keyword: 'med'
    });
    assert.equal(search.results.length, 1);
    assert.equal(search.results[0].creatorUserId, 'usr_model_valentina');
    assert.ok(search.popularTags.includes('1080p'));
  });

  it('4. asigna colores VIP por monto de recarga con vigencia de 30 días, renueva con nueva compra, vence automáticamente y protege datos financieros', () => {
    const engine = new AdvancedBroadcastAndVipEngine();

    // Recarga de 750 tokens el 17/11/2026 -> Nivel ORO (#FFD700) activo hasta 17/12/2026 (30 días)
    const goldStatus = engine.processConfirmedTokenReloadForVip({
      userId: 'usr_carlos_vip',
      txId: 'tx_reload_750',
      tokensPurchased: 750,
      paymentStatus: 'CONFIRMED',
      reloadedAtIso: '2026-11-17T15:00:00Z'
    });

    assert.equal(goldStatus.currentTier, 'ORO');
    assert.equal(goldStatus.activeColorHex, '#FFD700');
    assert.equal(goldStatus.lastReloadFormatted, '17/11/2026');
    assert.equal(goldStatus.expiresAtFormatted, '17/12/2026');
    assert.equal(goldStatus.daysRemaining, 30);
    assert.equal(goldStatus.status, 'ACTIVE');
    assert.equal(goldStatus.nextTierAvailable?.tier, 'DIAMANTE_AZUL');

    // Presentación pública jamás expone importes financieros ni fecha de recarga sin permiso
    const pubDefault = engine.getPublicViewerVipPresentation('usr_carlos_vip', '2026-11-25T15:00:00Z');
    assert.equal(pubDefault.publicColorHex, '#FFD700');
    assert.equal(pubDefault.publicLastReloadDate, null);
    assert.equal(pubDefault.financialAmountsExposed, false);

    // Nueva recarga de 1,500 tokens el 01/12/2026 sube a DIAMANTE_AZUL (#38BDF8) y reinicia los 30 días hasta 31/12/2026
    const diamondStatus = engine.processConfirmedTokenReloadForVip({
      userId: 'usr_carlos_vip',
      txId: 'tx_reload_1500',
      tokensPurchased: 1500,
      paymentStatus: 'CONFIRMED',
      reloadedAtIso: '2026-12-01T12:00:00Z'
    });
    assert.equal(diamondStatus.currentTier, 'DIAMANTE_AZUL');
    assert.equal(diamondStatus.activeColorHex, '#38BDF8');
    assert.equal(diamondStatus.expiresAtFormatted, '31/12/2026');

    // Después de los 30 días (05/01/2027) sin recargar, vence automáticamente y vuelve al color estándar (#F5F5FA)
    const expiredStatus = engine.getUserVipStatus('usr_carlos_vip', '2027-01-05T12:00:00Z');
    assert.equal(expiredStatus.status, 'EXPIRED');
    assert.equal(expiredStatus.currentTier, 'ESTANDAR');
    assert.equal(expiredStatus.activeColorHex, '#F5F5FA');
    assert.equal(expiredStatus.daysRemaining, 0);
  });

  it('5. ignora pagos fallidos o gratuitos para VIP, revoca por contracargo y audita cambios del administrador', () => {
    const engine = new AdvancedBroadcastAndVipEngine();

    // Faucet gratuito no otorga VIP
    const promoRes = engine.processConfirmedTokenReloadForVip({
      userId: 'usr_free',
      txId: 'tx_free_1',
      tokensPurchased: 600,
      paymentStatus: 'CONFIRMED',
      isPromoOrFreeFaucet: true
    });
    assert.equal(promoRes.currentTier, 'ESTANDAR');

    // Recarga VIP Morado (5,000 tokens) y posterior revocación por contracargo
    engine.processConfirmedTokenReloadForVip({
      userId: 'usr_chargeback',
      txId: 'tx_5000',
      tokensPurchased: 5000,
      paymentStatus: 'CONFIRMED'
    });
    const revoked = engine.revokeVipOnRefundOrChargeback('usr_chargeback', 'tx_5000');
    assert.equal(revoked.status, 'REVOKED_REFUND');
    assert.equal(revoked.activeColorHex, '#F5F5FA');

    // Configuración administrativa registra auditoría
    engine.updateAdminQualityLoyaltySettings('ADMIN-COL-01', { maxBitrateKbps: 9000 });
    assert.equal(engine.getAdminAuditLog().length, 1);
  });
});
