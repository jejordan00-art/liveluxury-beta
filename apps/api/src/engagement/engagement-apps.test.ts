/**
 * apps/api/src/engagement/engagement-apps.test.ts
 * Pruebas unitarias para EngagementAppsEngine:
 * Chaturbate, Stripchat, CamSoda, BongaCams y XloveCam
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { EngagementAppsEngine } from './engagement-apps.ts';

describe('Ingeniería Inversa de 5 Plataformas (Chaturbate, Stripchat, CamSoda, BongaCams, XloveCam)', () => {
  it('Chaturbate: hace girar Spin the Wheel por 45 tokens y asigna 1 de los 12 premios garantizados', () => {
    const engine = new EngagementAppsEngine();

    const result = engine.spinWheel({
      roomId: 'room_valentina',
      userId: 'usr_carlos_med',
      userName: 'Carlos_Med',
      costTokens: 45
    });

    assert.equal(result.costTokens, 45);
    assert.ok(result.prizeWon);
    assert.ok(result.prizeWon.id >= 1 && result.prizeWon.id <= 12);

    const winners = engine.getRecentWinners('room_valentina');
    assert.equal(winners.length, 1);
    assert.equal(winners[0].userName, 'Carlos_Med');
  });

  it('Chaturbate: permite consultar la lista oficial de 12 premios (/wheel)', () => {
    const engine = new EngagementAppsEngine();
    const prizelist = engine.getWheelPrizelist();

    assert.equal(prizelist.length, 12);
    assert.ok(prizelist.some(p => p.category === 'DANCE'));
    assert.ok(prizelist.some(p => p.category === 'PHOTO'));
  });

  it('Chaturbate: desbloqueo de contenido PPV por compra individual o gratis con Club de Fans', () => {
    const engine = new EngagementAppsEngine();

    assert.equal(engine.isMediaUnlocked('usr_viewer_01', 'vid_01'), false);
    const unlock = engine.unlockMediaItem('usr_viewer_01', 'vid_01');
    assert.equal(unlock.unlockType, 'PURCHASE');
    assert.equal(unlock.costTokens, 255);
    assert.equal(engine.isMediaUnlocked('usr_viewer_01', 'vid_01'), true);

    engine.setFanClubMembership('usr_vip_fan', 'usr_model_valentina', true);
    const fanUnlock = engine.unlockMediaItem('usr_vip_fan', 'vid_01');
    assert.equal(fanUnlock.unlockType, 'FAN_CLUB_MEMBERSHIP');
    assert.equal(fanUnlock.costTokens, 0);
  });

  it('Chaturbate & BongaCams: lanza los dados (Roll the Dice 2d6) por 25 TEST y otorga bono por dobles', () => {
    const engine = new EngagementAppsEngine();

    const roll = engine.rollDice({
      roomId: 'room_valentina',
      userId: 'usr_andres',
      userName: 'Andres_BOG',
      costTokens: 25,
      forcedDice: [6, 6]
    });

    assert.equal(roll.total, 12);
    assert.equal(roll.isDouble, true);
    assert.ok(roll.prizeLabel.includes('BONO DOBLES 2X'));
  });

  it('Stripchat: calcula niveles de vibración Lovense (Sonic Tiers) y habilita Modo Espía en privado', () => {
    const engine = new EngagementAppsEngine();

    const ultraVibration = engine.triggerLovenseTip({
      roomId: 'room_valentina',
      userId: 'usr_vip',
      userName: 'VIP_Paisa',
      tokensTipped: 150
    });

    assert.equal(ultraVibration.intensityTier, 'ULTRA');
    assert.equal(ultraVibration.durationSeconds, 30);
    assert.equal(ultraVibration.sonicWaveRpm, 4800);

    // Modo Espía autorizado por la modelo (15 TEST/min sin chat ni micrófono)
    const spy = engine.startSpySession({
      roomId: 'room_valentina',
      viewerUserId: 'usr_curioso',
      isRoomInPrivateShow: true,
      modelAllowsSpy: true,
      spyRateTokensPerMin: 15
    });
    assert.equal(spy.ratePerMinuteTokens, 15);
    assert.equal(spy.canChat, false);
    assert.equal(spy.status, 'ACTIVE');

    // Designación de Caballero de la Sala (Room Knight)
    const knight = engine.assignRoomKnight({
      roomId: 'room_valentina',
      userId: 'usr_vip',
      userName: 'VIP_Paisa'
    });
    assert.equal(knight.canMuteSpammers, true);
    assert.ok(knight.badgeLabel.includes('Caballero'));
  });

  it('CamSoda: gestiona sesión Cam2Cam garantizando visibilidad exclusiva para la modelo', () => {
    const engine = new EngagementAppsEngine();

    const reqSession = engine.toggleCam2CamSession({
      roomId: 'room_valentina',
      viewerUserId: 'usr_cam_viewer',
      creatorUserId: 'usr_model_valentina',
      action: 'APPROVE'
    });

    assert.equal(reqSession.status, 'ACTIVE');
    assert.equal(reqSession.visibleOnlyToCreator, true);
  });

  it('BongaCams: suma puntos en tiempo real al Torneo Reina Colombia y actualiza el ranking', () => {
    const engine = new EngagementAppsEngine();

    // Valentina arranca en #3 con 14,850 pts; al recibir 4,000 pts sube al #1 (18,850 pts)
    const leaderboard = engine.recordContestPoints('usr_model_valentina', 4000);
    assert.equal(leaderboard[0].creatorUserId, 'usr_model_valentina');
    assert.equal(leaderboard[0].rank, 1);
    assert.equal(leaderboard[0].prizePoolBonusTokens, 5000);
  });

  it('XloveCam: eleva el Termómetro de Ambiente hasta Clímax VIP y agenda Cita Privada con Escrow', () => {
    const engine = new EngagementAppsEngine();

    const heat = engine.addRoomHeat('room_valentina', 400); // 680 + 400 = 1080 >= 1000
    assert.equal(heat.level, 'CLIMAX_VIP');
    assert.equal(heat.heatPercent, 100);

    const appointment = engine.schedulePrivateAppointment({
      creatorUserId: 'usr_model_valentina',
      viewerUserId: 'usr_ejecutivo',
      viewerName: 'Ejecutivo_MDE',
      scheduledIsoDate: '2026-11-20T21:00:00-05:00',
      durationMinutes: 30,
      ratePerMinuteTokens: 60
    });

    assert.equal(appointment.escrowTokensLocked, 1800);
    assert.equal(appointment.status, 'CONFIRMED_ESCROW');
  });
});
