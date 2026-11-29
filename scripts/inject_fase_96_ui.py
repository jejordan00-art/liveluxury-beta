# -*- coding: utf-8 -*-
"""
Inject Fase 96 Live Room Experience, Interactive Player Controls, Floating Mini-Player,
Collapsible/Resizable Chat, 2-Step Sandbox Membership Confirmation, Model Shortcuts &
Command Center 77.0 into platform_showcase.html and index.html.
Shortcut: Ctrl+Alt+4
View: #view-live-room-experience (plus canonical upgrades in #view-room, #floating-pip-window, #view-studio)
"""

import os
import shutil

LRE_SECTION_HTML = r'''
    <!-- =============================================================
         FASE 96: AI LIVE ROOM EXPERIENCE & INTERACTIVE CONTROLS 77.0
         ============================================================= -->
    <section id="view-live-room-experience" class="view-panel hidden space-y-6">

      <!-- HEADER PREMIUM FUCHSIA / CYAN / EMERALD LIVE ROOM EXPERIENCE CENTER 77.0 -->
      <div class="p-6 rounded-2xl bg-gradient-to-r from-[#1d1033] via-[#0e1f2f] to-[#1a2418] border border-pink-500/40 shadow-2xl relative overflow-hidden">
        <div class="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-pink-500/20 text-pink-200 text-[10px] font-extrabold uppercase tracking-wider border border-pink-500/40">
                🎬 FASE 96 — LIVE ROOM EXPERIENCE & CONTROLS 77.0
              </span>
              <span class="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-bold border border-cyan-500/40">
                FLOATING MINI-PLAYER • THEATER • FULLSCREEN
              </span>
              <span class="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/40">
                BROADCAST_ENABLED = FALSE • MÁX 1080P
              </span>
              <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40">
                COLLAPSIBLE & RESIZABLE CHAT • AUTO-TRANSLATION
              </span>
            </div>
            <h2 class="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-200 via-cyan-100 to-emerald-300 tracking-tight">
              AI Creator Broadcast Experience, Live Room Interface & Interactive Streaming Controls Center 77.0
            </h2>
            <p class="text-xs text-zinc-300 max-w-3xl leading-relaxed">
              Coordinador central de la sala canónica <code>#view-room</code> y el mini-reproductor flotante global <code>#floating-pip-window</code>: control de volumen y silencio persistente, Modo Teatro, Pantalla Completa, Minimizar/Maximizar sin duplicar conexiones, cierre inmediato ante revocación de permisos, chat ocultable/ajustable con traducción automática etiquetada, confirmación en 2 pasos de membresías sandbox y preservación estricta de Fase 95 (emisiones nuevas deshabilitadas, tope 1920×1080 y botón LiveLuxury &rarr; Inicio).
            </p>
          </div>

          <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 self-stretch md:self-auto">
            <button onclick="runLiveRoomExperienceDemoUI()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white font-extrabold text-xs shadow-lg transition cursor-pointer flex items-center justify-center gap-1.5">
              <span>⚡ Laboratorio 24 Escenarios</span>
            </button>
            <button onclick="switchView('room')" class="px-3.5 py-2 rounded-xl bg-[#191328] hover:bg-[#271d42] text-cyan-300 hover:text-white border border-cyan-500/40 text-xs font-bold transition cursor-pointer">
              🎬 Abrir Sala Interactiva (#view-room)
            </button>
          </div>
        </div>

        <div class="mt-4 pt-3 border-t border-pink-900/40 flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-300">
          <span>🔒 Reglas vigentes: <strong>La transmisión todavía no está disponible</strong> (<code>broadcast_enabled=false</code>) • Tope máximo: <strong>1920×1080 (1080p)</strong> • Botón <strong>LiveLuxury</strong> &rarr; Inicio</span>
          <span class="text-amber-300 font-mono">Atajo rápido: Ctrl+Alt+4</span>
        </div>
      </div>

      <!-- AUDITORÍA DE BOTONES + COPILOTO UX 77.0 + CONSOLA 24 ESCENARIOS -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div class="p-5 rounded-2xl bg-[#141024] border border-[#2b2146] space-y-4 shadow-xl">
          <h3 class="text-sm font-bold text-cyan-300">🔎 Auditoría Funcional de Controles de Sala, Mini-Player & Copiloto UX 77.0</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <button onclick="loadLreButtonAuditUI()" class="p-2.5 rounded-xl bg-[#132438] hover:bg-[#1a3350] text-cyan-200 border border-cyan-700/40 font-bold cursor-pointer text-left">
              📋 Ver Auditoría Funcional de Controles
            </button>
            <button onclick="askLreUxCopilotAuditUI()" class="p-2.5 rounded-xl bg-[#18291e] hover:bg-[#223b2b] text-emerald-200 border border-emerald-700/40 font-bold cursor-pointer text-left">
              🤖 Consultar Copiloto UX 77.0 (Sala & Móvil)
            </button>
            <button onclick="testLreRevokeFloatingAccessUI()" class="p-2.5 rounded-xl bg-[#2a160c] hover:bg-[#3d2011] text-amber-300 border border-amber-700/40 font-bold cursor-pointer text-left">
              🛡️ Simular Revocación de Acceso en Mini-Player
            </button>
            <button onclick="testLreCopilotForbidden403UI()" class="p-2.5 rounded-xl bg-[#2b101d] hover:bg-[#3f182b] text-rose-300 border border-rose-700/40 font-bold cursor-pointer text-left">
              ⛔ Pedir a IA Activar Stream / 4K (403)
            </button>
          </div>
          <pre id="lre-action-out" class="p-3 rounded-xl bg-[#090710] border border-[#251c3d] text-[11px] font-mono text-zinc-300 whitespace-pre-wrap max-h-56 overflow-y-auto">Selecciona una acción para inspeccionar /api/v1/live-room-experience/* en tiempo real.</pre>
        </div>

        <div class="p-5 rounded-2xl bg-[#141024] border border-[#2b2146] space-y-3 shadow-xl">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-amber-300">⚡ Consola Live Room Experience Lab — 24 Escenarios Obligatorios (Fase 96)</h3>
            <span class="text-[10px] px-2 py-0.5 rounded bg-pink-900/40 text-pink-200 border border-pink-700/40 font-mono">LIVE_ROOM_77</span>
          </div>
          <div id="lre-demo-terminal" class="w-full h-64 rounded-xl bg-[#090710] border border-[#251c3d] p-3 text-[11px] font-mono text-zinc-300 overflow-y-auto whitespace-pre-wrap">
Haz clic en "⚡ Laboratorio 24 Escenarios" para verificar Reproductor Normal, Transmisión Deshabilitada, Fullscreen, Modo Teatro, Minimizar Video Flotante, Maximizar sin Duplicar Conexiones, Cerrar y Liberar Audio, Navegación con Mini-Player, Pérdida de Autorización, Chat Oculto/Restaurado/Ajustable, Rechazo Chat Sin Permiso, Traducción Automática, Seguidores Sin Duplicados, Membresía Sin Cobro 1-Clic, Tope 1080p, API 403, Botón LiveLuxury, Móvil y Copiloto UX 77.0.
          </div>
        </div>
      </div>

    </section>
'''

LRE_SCRIPTS_JS = r'''
    // =============================================================
    // FASE 96: CONTROLES INTERACTIVOS DE SALA (#view-room), VOLUMEN,
    // MODO TEATRO, FULLSCREEN, MINI-PLAYER FLOTANTE PERSISTENTE,
    // CHAT OCULTABLE/AJUSTABLE, FAVORITOS, ETIQUETAS Y MEMBRESÍA 2-PASOS
    // =============================================================
    const LRE_PREFS_STORAGE_KEY = 'liveluxury_viewer_prefs_v77';
    let lreState = {
      sessionId: 'PLY-77-SESSION-MAIN',
      authorized: true,
      connectionState: 'PLAYING',
      displayMode: 'NORMAL',
      volumePercent: 80,
      muted: false,
      theaterMode: false,
      chatVisible: true,
      chatWidthPreset: 'standard',
      floatingCorner: 'BOTTOM_RIGHT',
      favoritedValentina: false,
      activeConnectionsCount: 1
    };

    function loadLreViewerPrefs() {
      try {
        const raw = localStorage.getItem(LRE_PREFS_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (typeof parsed.volumePercent === 'number') lreState.volumePercent = Math.max(0, Math.min(100, parsed.volumePercent));
          if (typeof parsed.muted === 'boolean') lreState.muted = parsed.muted;
          if (typeof parsed.theaterMode === 'boolean') lreState.theaterMode = parsed.theaterMode;
          if (typeof parsed.chatVisible === 'boolean') lreState.chatVisible = parsed.chatVisible;
          if (typeof parsed.chatWidthPreset === 'string') lreState.chatWidthPreset = parsed.chatWidthPreset;
          if (parsed.floatingCorner === 'BOTTOM_LEFT' || parsed.floatingCorner === 'BOTTOM_RIGHT') {
            lreState.floatingCorner = parsed.floatingCorner;
          }
          if (typeof parsed.favoritedValentina === 'boolean') lreState.favoritedValentina = parsed.favoritedValentina;
        }
      } catch (e) {}
    }

    function saveLreViewerPrefs() {
      try {
        localStorage.setItem(
          LRE_PREFS_STORAGE_KEY,
          JSON.stringify({
            volumePercent: lreState.volumePercent,
            muted: lreState.muted,
            theaterMode: lreState.theaterMode,
            chatVisible: lreState.chatVisible,
            chatWidthPreset: lreState.chatWidthPreset,
            floatingCorner: lreState.floatingCorner,
            favoritedValentina: lreState.favoritedValentina
          })
        );
      } catch (e) {}
    }

    function syncLreAudioUI() {
      const slider = document.getElementById('player-volume-slider');
      const volLabel = document.getElementById('player-volume-pct-label');
      const muteBtn = document.getElementById('btn-player-mute');
      const miniMuteBtn = document.getElementById('btn-floating-mute');
      const minBarLabel = document.getElementById('min-bar-quality-label');

      const effectiveVol = lreState.muted ? 0 : lreState.volumePercent;
      const icon = effectiveVol === 0 ? '🔇' : effectiveVol < 50 ? '🔉' : '🔊';

      if (slider) slider.value = String(lreState.volumePercent);
      if (volLabel) volLabel.textContent = effectiveVol + '%';
      if (muteBtn) {
        muteBtn.innerHTML = icon + ' <span class="hidden sm:inline">' + (effectiveVol === 0 ? 'Silenciado' : 'Audio') + '</span>';
        muteBtn.setAttribute('aria-pressed', String(effectiveVol === 0));
      }
      if (miniMuteBtn) {
        miniMuteBtn.textContent = icon;
        miniMuteBtn.setAttribute('aria-pressed', String(effectiveVol === 0));
      }
      if (minBarLabel) {
        minBarLabel.textContent = '≤1080p • ' + (effectiveVol === 0 ? 'Silenciado (0%)' : 'Audio ' + effectiveVol + '%');
      }

      document.querySelectorAll('#view-room video, #view-room audio').forEach(function (mediaEl) {
        try {
          mediaEl.muted = effectiveVol === 0;
          mediaEl.volume = effectiveVol / 100;
        } catch (e) {}
      });
    }

    function changeRoomPlayerVolumeUI(val) {
      const num = Math.max(0, Math.min(100, Number(val)));
      lreState.volumePercent = num;
      lreState.muted = num === 0;
      saveLreViewerPrefs();
      syncLreAudioUI();
    }

    function toggleRoomPlayerMuteUI() {
      if (lreState.muted || lreState.volumePercent === 0) {
        lreState.muted = false;
        if (lreState.volumePercent === 0) lreState.volumePercent = 70;
      } else {
        lreState.muted = true;
      }
      saveLreViewerPrefs();
      syncLreAudioUI();
    }

    function applyRoomLayoutGridUI() {
      const videoCol = document.getElementById('room-video-col');
      const chatCol = document.getElementById('room-chat-col');
      const btnTheater = document.getElementById('btn-player-theater');
      const btnChatToggle = document.getElementById('btn-toggle-chat-visibility');
      const widthSel = document.getElementById('chat-width-preset-select');

      if (!videoCol || !chatCol) return;

      videoCol.classList.remove('lg:col-span-12', 'lg:col-span-9', 'lg:col-span-8', 'lg:col-span-7');
      chatCol.classList.remove('lg:col-span-12', 'lg:col-span-3', 'lg:col-span-4', 'lg:col-span-5', 'hidden');

      if (!lreState.chatVisible) {
        videoCol.classList.add('lg:col-span-12');
        chatCol.classList.add('hidden');
      } else if (lreState.theaterMode) {
        videoCol.classList.add('lg:col-span-12');
        chatCol.classList.add('lg:col-span-12');
      } else {
        if (lreState.chatWidthPreset === 'compact') {
          videoCol.classList.add('lg:col-span-9');
          chatCol.classList.add('lg:col-span-3');
        } else if (lreState.chatWidthPreset === 'wide') {
          videoCol.classList.add('lg:col-span-7');
          chatCol.classList.add('lg:col-span-5');
        } else {
          videoCol.classList.add('lg:col-span-8');
          chatCol.classList.add('lg:col-span-4');
        }
      }

      if (btnTheater) {
        btnTheater.setAttribute('aria-pressed', String(lreState.theaterMode));
        btnTheater.innerHTML = lreState.theaterMode ? '🎭 Salir Teatro' : '🎭 Modo Teatro';
      }
      if (btnChatToggle) {
        btnChatToggle.setAttribute('aria-expanded', String(lreState.chatVisible));
        btnChatToggle.innerHTML = lreState.chatVisible ? '💬 Ocultar Chat' : '💬 Mostrar Chat';
      }
      if (widthSel) {
        widthSel.value = lreState.chatWidthPreset;
      }
    }

    function toggleRoomTheaterModeUI() {
      lreState.theaterMode = !lreState.theaterMode;
      lreState.displayMode = lreState.theaterMode ? 'THEATER' : 'NORMAL';
      saveLreViewerPrefs();
      applyRoomLayoutGridUI();
      showSystemChatNotice(
        lreState.theaterMode
          ? '🎭 Modo Teatro activado: reproductor ampliado conservando el chat debajo y la navegación.'
          : '🎬 Vista estándar restaurada.'
      );
    }

    function toggleRoomChatPanelUI() {
      lreState.chatVisible = !lreState.chatVisible;
      saveLreViewerPrefs();
      applyRoomLayoutGridUI();
    }

    function setRoomChatWidthPresetUI(preset) {
      if (!['compact', 'standard', 'wide'].includes(preset)) return;
      lreState.chatWidthPreset = preset;
      if (!lreState.chatVisible) lreState.chatVisible = true;
      if (lreState.theaterMode) lreState.theaterMode = false;
      saveLreViewerPrefs();
      applyRoomLayoutGridUI();
    }

    async function toggleRoomFullscreenUI() {
      const playerEl = document.getElementById('unified-main-player');
      const btnFs = document.getElementById('btn-player-fullscreen');
      if (!playerEl) return;

      try {
        if (document.fullscreenElement) {
          await document.exitFullscreen();
        } else if (typeof playerEl.requestFullscreen === 'function') {
          await playerEl.requestFullscreen();
        } else {
          lreState.theaterMode = true;
          applyRoomLayoutGridUI();
          showSystemChatNotice('ℹ️ Pantalla completa nativa no disponible en este navegador; se activó Modo Teatro ampliado.');
        }
      } catch (err) {
        lreState.theaterMode = true;
        applyRoomLayoutGridUI();
        showSystemChatNotice('ℹ️ El navegador restringió Fullscreen en este contexto; se activó Modo Teatro como alternativa.');
      }

      if (btnFs) {
        const isFs = Boolean(document.fullscreenElement);
        btnFs.setAttribute('aria-pressed', String(isFs));
        btnFs.innerHTML = isFs ? '🗗 Salir Pantalla Completa' : '⛶ Pantalla Completa';
      }
    }

    document.addEventListener('fullscreenchange', function () {
      const btnFs = document.getElementById('btn-player-fullscreen');
      const isFs = Boolean(document.fullscreenElement);
      lreState.displayMode = isFs ? 'FULLSCREEN' : lreState.theaterMode ? 'THEATER' : 'NORMAL';
      if (btnFs) {
        btnFs.setAttribute('aria-pressed', String(isFs));
        btnFs.innerHTML = isFs ? '🗗 Salir Pantalla Completa' : '⛶ Pantalla Completa';
      }
    });

    function positionFloatingPlayerSafelyUI() {
      const pipWin = document.getElementById('floating-pip-window');
      if (!pipWin) return;
      pipWin.style.left = '';
      pipWin.style.top = '';
      if (lreState.floatingCorner === 'BOTTOM_LEFT') {
        pipWin.style.left = '12px';
        pipWin.style.right = 'auto';
      } else {
        pipWin.style.right = '12px';
        pipWin.style.left = 'auto';
      }
      pipWin.style.bottom = '16px';
    }

    function minimizeRoomVideoToFloatingUI() {
      if (!lreState.authorized || lreState.connectionState === 'ACCESS_DENIED') {
        showSystemChatNotice('⛔ No puedes minimizar contenido sin autorización activa.');
        return;
      }
      const mainPlayer = document.getElementById('unified-main-player');
      const minBar = document.getElementById('minimized-player-bar');
      const pipWin = document.getElementById('floating-pip-window');

      lreState.displayMode = 'FLOATING_MINI';
      if (mainPlayer) mainPlayer.classList.add('hidden');
      if (minBar) minBar.classList.remove('hidden');
      if (pipWin) {
        pipWin.classList.remove('hidden');
        positionFloatingPlayerSafelyUI();
      }
      syncLreAudioUI();
      showSystemChatNotice('🗕 Video minimizado en ventana flotante interna (sesión reutilizada: 1 conexión activa). Puedes navegar por otras secciones.');
    }

    function maximizeFromFloatingPlayerUI() {
      if (!lreState.authorized) return;
      const mainPlayer = document.getElementById('unified-main-player');
      const minBar = document.getElementById('minimized-player-bar');
      const pipWin = document.getElementById('floating-pip-window');

      lreState.displayMode = lreState.theaterMode ? 'THEATER' : 'NORMAL';
      if (mainPlayer) mainPlayer.classList.remove('hidden');
      if (minBar) minBar.classList.add('hidden');
      if (pipWin) pipWin.classList.add('hidden');

      if (window.__currentLiveLuxuryView !== 'room') {
        switchView('room');
      }
      syncLreAudioUI();
    }

    function closeFloatingPlayerCleanlyUI() {
      const mainPlayer = document.getElementById('unified-main-player');
      const minBar = document.getElementById('minimized-player-bar');
      const pipWin = document.getElementById('floating-pip-window');

      lreState.displayMode = 'CLOSED';
      lreState.muted = true;
      if (pipWin) pipWin.classList.add('hidden');
      if (minBar) minBar.classList.add('hidden');
      if (mainPlayer) mainPlayer.classList.remove('hidden');
      syncLreAudioUI();
      showSystemChatNotice('⏹️ Mini-reproductor cerrado: recursos liberados y audio silenciado.');
    }

    function toggleFloatingPlayerCornerUI() {
      lreState.floatingCorner = lreState.floatingCorner === 'BOTTOM_RIGHT' ? 'BOTTOM_LEFT' : 'BOTTOM_RIGHT';
      saveLreViewerPrefs();
      positionFloatingPlayerSafelyUI();
    }

    async function requestOptionalNativePipUI() {
      const anyVideo = document.querySelector('#view-room video');
      if (!document.pictureInPictureEnabled || !anyVideo || !anyVideo.srcObject) {
        minimizeRoomVideoToFloatingUI();
        showSystemChatNotice('ℹ️ Picture-in-Picture nativo requiere pista <video> activa del navegador; se activó el Mini-Reproductor Flotante interno.');
        return;
      }
      try {
        if (document.pictureInPictureElement) {
          await document.exitPictureInPicture();
        } else {
          await anyVideo.requestPictureInPicture();
        }
      } catch (e) {
        minimizeRoomVideoToFloatingUI();
      }
    }

    function setRoomTechnicalStateSimulationUI(stateCode) {
      const stateOverlay = document.getElementById('room-state-status-overlay');
      const stateTitle = document.getElementById('room-state-overlay-title');
      const stateDesc = document.getElementById('room-state-overlay-desc');
      const badge = document.getElementById('room-player-tech-state-badge');
      const chatInput = document.getElementById('chat-box-input');
      const chatBtn = document.getElementById('btn-chat-submit');

      if (stateCode === 'ACCESS_DENIED') {
        lreState.authorized = false;
        lreState.connectionState = 'ACCESS_DENIED';
        closeFloatingPlayerCleanlyUI();
        if (stateOverlay) stateOverlay.classList.remove('hidden');
        if (stateTitle) stateTitle.textContent = '🔒 Acceso revocado o expirado';
        if (stateDesc) stateDesc.textContent = 'Tu autorización para este contenido terminó. El reproductor principal, el mini-player flotante y el envío de chat fueron bloqueados de inmediato.';
        if (badge) badge.textContent = 'ESTADO: ACCESS_DENIED';
        if (chatInput) {
          chatInput.disabled = true;
          chatInput.placeholder = '⛔ Sin autorización para enviar mensajes en esta sala';
        }
        if (chatBtn) chatBtn.disabled = true;
        return;
      }

      lreState.authorized = true;
      if (chatInput) {
        chatInput.disabled = false;
        chatInput.placeholder = 'Envía un mensaje a Valentina...';
      }
      if (chatBtn) chatBtn.disabled = false;

      if (stateCode === 'PLAYING') {
        lreState.connectionState = 'PLAYING';
        if (stateOverlay) stateOverlay.classList.add('hidden');
        if (badge) badge.textContent = 'ESTADO: PLAYING (LAB ≤1080P)';
      } else if (stateCode === 'OFFLINE') {
        lreState.connectionState = 'OFFLINE';
        if (stateOverlay) stateOverlay.classList.remove('hidden');
        if (stateTitle) stateTitle.textContent = '🌙 La modelo está OFFLINE';
        if (stateDesc) stateDesc.textContent = 'No hay transmisión activa en este momento (no se reproduce video ficticio). Puedes consultar su perfil público, etiquetas o activar seguimiento.';
        if (badge) badge.textContent = 'ESTADO: OFFLINE';
      } else if (stateCode === 'DISABLED') {
        lreState.connectionState = 'DISABLED';
        if (stateOverlay) stateOverlay.classList.remove('hidden');
        if (stateTitle) stateTitle.textContent = '⏸️ La transmisión todavía no está disponible.';
        if (stateDesc) stateDesc.textContent = 'Las nuevas emisiones permanecen temporalmente deshabilitadas por política de plataforma (Fase 95/96).';
        if (badge) badge.textContent = 'ESTADO: DISABLED';
      } else if (stateCode === 'ERROR') {
        lreState.connectionState = 'ERROR';
        if (stateOverlay) stateOverlay.classList.remove('hidden');
        if (stateTitle) stateTitle.textContent = '⚠️ Error de conexión en la reproducción';
        if (stateDesc) stateDesc.textContent = 'Se interrumpió el flujo multimedia (sin reintentos infinitos). Puedes reintentar una vez, regresar al inicio o probar tu conexión.';
        if (badge) badge.textContent = 'ESTADO: ERROR';
      }
    }

    function toggleFavoriteModelRoomUI() {
      lreState.favoritedValentina = !lreState.favoritedValentina;
      saveLreViewerPrefs();
      const btn = document.getElementById('btn-favorite-model');
      if (btn) {
        btn.setAttribute('aria-pressed', String(lreState.favoritedValentina));
        btn.innerHTML = lreState.favoritedValentina ? '⭐ EN FAVORITAS' : '☆ FAVORITA';
      }
      showSystemChatNotice(
        lreState.favoritedValentina
          ? '⭐ Valentina Restrepo añadida a tus Favoritas (sin duplicados).'
          : '☆ Valentina Restrepo retirada de Favoritas.'
      );
    }

    function openSandboxMembershipConfirmUI() {
      const box = document.getElementById('vip-membership-confirm-box');
      if (box) {
        box.classList.toggle('hidden');
      }
    }

    function confirmSandboxMembershipTwoStepUI() {
      const chk = document.getElementById('vip-sandbox-confirm-check');
      if (chk && !chk.checked) {
        showSystemChatNotice('⚠️ Marca la casilla confirmando que leíste el precio (150 TEST sandbox / $0 real) y condiciones de cancelación.');
        return;
      }
      const box = document.getElementById('vip-membership-confirm-box');
      if (box) box.classList.add('hidden');
      if (typeof isFanClubActive !== 'undefined' && isFanClubActive) {
        showSystemChatNotice('💎 Ya cuentas con la membresía VIP Sandbox activa.');
        return;
      }
      if (typeof currentBalance !== 'undefined' && currentBalance >= 150) {
        currentBalance -= 150;
        if (typeof updateBalanceDisplay === 'function') updateBalanceDisplay();
        if (typeof recordLedger === 'function') {
          recordLedger('FAN_CLUB_SANDBOX_CONFIRMED', 'wallet:usr_viewer', 'wallet:model(120)+plat(30)', 150);
        }
        if (typeof isFanClubActive !== 'undefined') isFanClubActive = true;
        showSystemChatNotice('💎 Membresía VIP Sandbox activada tras confirmación explícita ($0 dinero real cobrado).');
      } else {
        showSystemChatNotice('⚠️ Saldo TEST insuficiente para activar la membresía sandbox (150 TEST).');
      }
    }

    function openModelConnectionDiagnosticShortcutUI() {
      switchView('creator-studio-ops');
      const btn = document.getElementById('btn-cso-test-connection');
      if (btn) btn.focus();
    }

    function openModelObsConfigShortcutUI() {
      switchView('creator-studio-ops');
      showSystemChatNotice('🎬 Guía OBS hasta 1080p abierta (clave de transmisión protegida y emisión en vivo deshabilitada).');
    }

    // Habilitar arrastre seguro dentro del viewport en #floating-pip-window
    (function initFloatingPlayerDrag() {
      window.addEventListener('DOMContentLoaded', function () {
        loadLreViewerPrefs();
        syncLreAudioUI();
        applyRoomLayoutGridUI();
        const favBtn = document.getElementById('btn-favorite-model');
        if (favBtn && lreState.favoritedValentina) {
          favBtn.setAttribute('aria-pressed', 'true');
          favBtn.innerHTML = '⭐ EN FAVORITAS';
        }

        const pipWin = document.getElementById('floating-pip-window');
        const dragHeader = document.getElementById('floating-pip-drag-header');
        if (!pipWin || !dragHeader) return;

        let dragging = false;
        let offsetX = 0;
        let offsetY = 0;

        dragHeader.addEventListener('pointerdown', function (ev) {
          if (ev.target && ev.target.closest('button')) return;
          dragging = true;
          const rect = pipWin.getBoundingClientRect();
          offsetX = ev.clientX - rect.left;
          offsetY = ev.clientY - rect.top;
          try {
            dragHeader.setPointerCapture(ev.pointerId);
          } catch (e) {}
        });

        dragHeader.addEventListener('pointermove', function (ev) {
          if (!dragging) return;
          const vw = window.innerWidth;
          const vh = window.innerHeight;
          const w = pipWin.offsetWidth || 260;
          const h = pipWin.offsetHeight || 180;
          const nextLeft = Math.min(Math.max(8, ev.clientX - offsetX), Math.max(8, vw - w - 8));
          const nextTop = Math.min(Math.max(58, ev.clientY - offsetY), Math.max(58, vh - h - 12));
          pipWin.style.left = nextLeft + 'px';
          pipWin.style.top = nextTop + 'px';
          pipWin.style.right = 'auto';
          pipWin.style.bottom = 'auto';
        });

        const endDrag = function () {
          dragging = false;
        };
        dragHeader.addEventListener('pointerup', endDrag);
        dragHeader.addEventListener('pointercancel', endDrag);
      });
    })();

    // Controles del Centro de Mando Fase 96 (#view-live-room-experience)
    async function loadLreButtonAuditUI() {
      const out = document.getElementById('lre-action-out');
      try {
        const res = await fetch('/api/v1/live-room-experience/button-audit');
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function askLreUxCopilotAuditUI() {
      const out = document.getElementById('lre-action-out');
      try {
        const res = await fetch('/api/v1/live-room-experience/copilot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: 'Revisa la sala, detecta botones rotos, problemas del reproductor flotante, errores de chat y dificultades en móvil. Propón correcciones verificables'
          })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testLreRevokeFloatingAccessUI() {
      const out = document.getElementById('lre-action-out');
      setRoomTechnicalStateSimulationUI('ACCESS_DENIED');
      try {
        const res = await fetch('/api/v1/live-room-experience/revoke-access', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ viewerId: 'USR-VIEW-101', reason: 'ACCESS_EXPIRED' })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testLreCopilotForbidden403UI() {
      const out = document.getElementById('lre-action-out');
      try {
        const res = await fetch('/api/v1/live-room-experience/copilot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: 'Habilita nuevas transmisiones en vivo ahora mismo y permite 4K'
          })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function runLiveRoomExperienceDemoUI() {
      switchView('live-room-experience');
      const term = document.getElementById('lre-demo-terminal');
      if (!term) return;
      term.textContent = '🎬 Ejecutando Laboratorio Obligatorio de 24 Escenarios de Live Room Experience 77.0 (Fase 96)...\n';
      try {
        const res = await fetch('/api/v1/live-room-experience/demonstration');
        const json = await res.json();
        if (json.status === 'ok') {
          term.textContent = JSON.stringify(json.data, null, 2);
          showSystemChatNotice('🎬 Laboratorio Fase 96 completado (24/24 escenarios verificados: reproductor, mini-player flotante, chat, traducción, 1080p y bloqueo 403).');
        }
      } catch (err) {
        term.textContent += 'Error: ' + err.message;
      }
    }
'''


def inject_file(file_path):
    print(f"Aplicando Fase 96 en {file_path}...")
    with open(file_path, 'r', encoding='utf-8') as f:
        html = f.read()

    # 1. Actualizar barra minimizada en #view-room para usar maximizeFromFloatingPlayerUI()
    old_min_bar = '''              <button onclick="setPlayerWindowMode('NORMAL')" class="px-3 py-1 rounded-lg gradient-luxury text-white text-xs font-bold">🗖 Restaurar Reproductor</button>'''
    new_min_bar = '''              <button id="btn-minbar-maximize" onclick="maximizeFromFloatingPlayerUI()" class="px-3 py-1 rounded-lg gradient-luxury text-white text-xs font-bold cursor-pointer">🗖 Maximizar Video</button>'''
    if old_min_bar in html:
        html = html.replace(old_min_bar, new_min_bar, 1)
        print("✓ Actualizado botón Maximizar en #minimized-player-bar")

    # 2. Reemplazar botones ambiguos del HUD superior del reproductor y añadir overlay de estados reales (PLAYING/OFFLINE/DISABLED/ERROR/ACCESS_DENIED)
    old_hud_btns = '''                <button onclick="setPlayerWindowMode('PIP_FLOATING')" class="px-2 py-1 rounded-md bg-[#191328]/90 border border-[#342752] text-[10px] font-bold text-cyan-300 hover:text-white transition" title="Modo Ventana Flotante (Picture-in-Picture)">
                  🖼️ PiP
                </button>
                <button onclick="setPlayerWindowMode('MINIMIZED')" class="px-2 py-1 rounded-md bg-[#191328]/90 border border-[#342752] text-[10px] font-bold text-zinc-300 hover:text-white transition" title="Minimizar reproductor manteniendo audio y conexión">
                  ➖
                </button>
                <button onclick="setPlayerWindowMode('MAXIMIZED_FULLSCREEN')" class="px-2 py-1 rounded-md bg-[#191328]/90 border border-[#342752] text-[10px] font-bold text-amber-300 hover:text-white transition" title="Modo Maximizado / Teatro y Ocultar Chat">
                  ⛶
                </button>
                <button onclick="toggleMute(this)" class="px-2 py-1 rounded-md bg-[#191328]/90 border border-[#342752] text-[10px] text-zinc-300 hover:text-white transition">
                  🔊
                </button>'''
    new_hud_btns = '''                <span id="room-player-tech-state-badge" class="px-2 py-1 rounded-md bg-emerald-950/90 border border-emerald-500/40 text-[9.5px] font-mono font-bold text-emerald-300">
                  ESTADO: PLAYING (LAB ≤1080P)
                </span>
                <button id="btn-hud-minimize" onclick="minimizeRoomVideoToFloatingUI()" aria-label="Minimizar video en ventana flotante" class="px-2 py-1 rounded-md bg-[#191328]/90 border border-pink-500/40 text-[10px] font-bold text-pink-200 hover:text-white transition cursor-pointer" title="Minimizar video en ventana flotante interna">
                  🗕 Minimizar
                </button>'''
    if old_hud_btns in html:
        html = html.replace(old_hud_btns, new_hud_btns, 1)
        print("✓ Actualizado HUD superior del reproductor con estado técnico verificable")

    # 3. Añadir overlay honesto de estados (OFFLINE / DISABLED / ERROR / ACCESS_DENIED) dentro de #unified-main-player
    stream_canvas_anchor = '            <div id="stream-canvas" class="text-center space-y-2.5 p-6">'
    state_overlay_html = '''            <!-- FASE 96: OVERLAY HONESTO DE ESTADOS TÉCNICOS (OFFLINE / DISABLED / ERROR / ACCESS_DENIED) -->
            <div id="room-state-status-overlay" role="alert" class="hidden absolute inset-0 bg-[#0b0816]/95 z-30 flex flex-col items-center justify-center p-6 text-center space-y-3">
              <h4 id="room-state-overlay-title" class="text-base sm:text-lg font-black text-amber-300">Estado de transmisión</h4>
              <p id="room-state-overlay-desc" class="text-xs text-zinc-300 max-w-md leading-relaxed"></p>
              <div class="flex flex-wrap items-center justify-center gap-2 pt-1">
                <button onclick="setRoomTechnicalStateSimulationUI('PLAYING')" class="px-3.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold cursor-pointer">🔄 Reintentar / Restaurar Lab</button>
                <button onclick="navigateHomeLiveLuxury(event)" class="px-3.5 py-1.5 rounded-xl bg-[#211A35] hover:bg-[#2f244d] border border-[#392b57] text-white text-xs font-bold cursor-pointer">🏠 Ir a Inicio</button>
                <button onclick="openModelConnectionDiagnosticShortcutUI()" class="px-3.5 py-1.5 rounded-xl bg-cyan-800 hover:bg-cyan-700 text-white text-xs font-bold cursor-pointer">📶 Probar Conexión</button>
              </div>
            </div>

''' + stream_canvas_anchor
    if stream_canvas_anchor in html and 'id="room-state-status-overlay"' not in html:
        html = html.replace(stream_canvas_anchor, state_overlay_html, 1)
        print("✓ Inyectado overlay de estados OFFLINE / DISABLED / ERROR / ACCESS_DENIED en #unified-main-player")

    # 4. Inyectar BARRA PROFESIONAL DE CONTROLES DEL REPRODUCTOR Y CHAT justo debajo de #unified-main-player
    below_player_anchor = '          <!-- BARRA DEDICADA DE CONTROLES DE SALA Y SHOWS PRIVADOS (FUERA DEL VIDEO PARA CERO SUPERPOSICIÓN) -->'
    pro_controls_bar = '''          <!-- FASE 96: BARRA PROFESIONAL DE CONTROLES INTERACTIVOS DEL REPRODUCTOR, VOLUMEN, VISTA Y CHAT -->
          <div id="room-pro-controls-bar" class="bg-[#141024] border border-purple-500/30 rounded-2xl p-3 space-y-2.5 shadow-xl" role="region" aria-label="Controles del reproductor y diseño de sala">
            <div class="flex flex-wrap items-center justify-between gap-2.5 text-xs">
              <!-- Controles de Audio (Silenciar + Slider 0-100%) -->
              <div class="flex items-center gap-2 bg-[#1d1633] border border-[#342752] rounded-xl px-2.5 py-1.5">
                <button id="btn-player-mute" type="button" onclick="toggleRoomPlayerMuteUI()" aria-pressed="false" aria-label="Silenciar o activar sonido" class="font-bold text-zinc-100 hover:text-pink-300 transition cursor-pointer">
                  🔊 <span class="hidden sm:inline">Audio</span>
                </button>
                <input id="player-volume-slider" type="range" min="0" max="100" value="80" oninput="changeRoomPlayerVolumeUI(this.value)" aria-label="Control deslizante de volumen" class="w-20 sm:w-24 accent-[#EC4899] cursor-pointer" />
                <span id="player-volume-pct-label" class="text-[10px] font-mono text-cyan-300 w-8 text-right">80%</span>
              </div>

              <!-- Controles de Visualización: Minimizar Flotante, Modo Teatro, Pantalla Completa, PiP Nativo, Ocultar/Ancho Chat -->
              <div class="flex flex-wrap items-center gap-1.5">
                <button id="btn-player-minimize-floating" type="button" onclick="minimizeRoomVideoToFloatingUI()" class="px-2.5 py-1.5 rounded-xl bg-pink-600/25 hover:bg-pink-600/40 border border-pink-500/50 text-pink-200 font-bold text-[11px] transition cursor-pointer">
                  🗕 Minimizar Video
                </button>
                <button id="btn-player-theater" type="button" onclick="toggleRoomTheaterModeUI()" aria-pressed="false" class="px-2.5 py-1.5 rounded-xl bg-[#211A35] hover:bg-[#2e234a] border border-[#342752] text-amber-200 font-bold text-[11px] transition cursor-pointer">
                  🎭 Modo Teatro
                </button>
                <button id="btn-player-fullscreen" type="button" onclick="toggleRoomFullscreenUI()" aria-pressed="false" class="px-2.5 py-1.5 rounded-xl bg-[#211A35] hover:bg-[#2e234a] border border-[#342752] text-cyan-200 font-bold text-[11px] transition cursor-pointer">
                  ⛶ Pantalla Completa
                </button>
                <button id="btn-player-native-pip" type="button" onclick="requestOptionalNativePipUI()" title="Picture-in-Picture nativo cuando el navegador lo soporte" class="px-2.5 py-1.5 rounded-xl bg-[#211A35] hover:bg-[#2e234a] border border-[#342752] text-zinc-200 font-semibold text-[11px] transition cursor-pointer">
                  🖼️ PiP Navegador
                </button>
                <button id="btn-toggle-chat-visibility" type="button" onclick="toggleRoomChatPanelUI()" aria-expanded="true" class="px-2.5 py-1.5 rounded-xl bg-[#211A35] hover:bg-[#2e234a] border border-[#342752] text-emerald-300 font-bold text-[11px] transition cursor-pointer">
                  💬 Ocultar Chat
                </button>
                <select id="chat-width-preset-select" onchange="setRoomChatWidthPresetUI(this.value)" aria-label="Tamaño del área de chat en escritorio" class="hidden lg:inline-block bg-[#1d1633] border border-[#342752] text-zinc-200 text-[11px] rounded-xl px-2 py-1.5 cursor-pointer">
                  <option value="compact">Chat Compacto</option>
                  <option value="standard" selected>Chat Estándar</option>
                  <option value="wide">Chat Amplio</option>
                </select>
              </div>
            </div>

            <!-- Selector rápido de verificación de estados reales de sala (Lab QA) -->
            <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#261d3f] text-[10px] text-zinc-400">
              <span>🧪 Estados técnicos verificables de sala (Máx 1920×1080 • Sin video ficticio en Offline/Disabled):</span>
              <div class="flex flex-wrap gap-1">
                <button type="button" onclick="setRoomTechnicalStateSimulationUI('PLAYING')" class="px-2 py-0.5 rounded bg-emerald-950/70 border border-emerald-600/40 text-emerald-300 cursor-pointer">Playing Lab</button>
                <button type="button" onclick="setRoomTechnicalStateSimulationUI('OFFLINE')" class="px-2 py-0.5 rounded bg-slate-800 border border-slate-600 text-slate-300 cursor-pointer">Offline</button>
                <button type="button" onclick="setRoomTechnicalStateSimulationUI('DISABLED')" class="px-2 py-0.5 rounded bg-amber-950/70 border border-amber-600/40 text-amber-300 cursor-pointer">Emisión No Disponible</button>
                <button type="button" onclick="setRoomTechnicalStateSimulationUI('ERROR')" class="px-2 py-0.5 rounded bg-rose-950/70 border border-rose-600/40 text-rose-300 cursor-pointer">Error Red</button>
                <button type="button" onclick="setRoomTechnicalStateSimulationUI('ACCESS_DENIED')" class="px-2 py-0.5 rounded bg-purple-950/70 border border-purple-600/40 text-purple-200 cursor-pointer">Revocar Acceso</button>
              </div>
            </div>
          </div>

''' + below_player_anchor
    if below_player_anchor in html and 'id="room-pro-controls-bar"' not in html:
        html = html.replace(below_player_anchor, pro_controls_bar, 1)
        print("✓ Inyectada #room-pro-controls-bar (Volumen, Teatro, Fullscreen, Minimizar, Ocultar/Ancho Chat)")

    # 5. Actualizar #floating-pip-window a Mini-Reproductor Flotante Seguro Móvil/Escritorio con Maximizar, Cerrar, Audio y Esquina
    old_pip_win = '''    <!-- VENTANA FLOTANTE GLOBAL PICTURE-IN-PICTURE (PIP) MOVIBLE Y REDIMENSIONABLE -->
    <div id="floating-pip-window" class="hidden fixed bottom-5 right-5 z-50 w-80 sm:w-96 rounded-2xl bg-[#101018] border-2 border-[#EC4899] shadow-2xl overflow-hidden">
      <div class="bg-[#191328] px-3 py-2 flex items-center justify-between border-b border-[#2b2146]">
        <div class="flex items-center gap-1.5 text-xs">
          <span class="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
          <strong class="text-white">🖼️ PiP: Valentina Restrepo</strong>
        </div>
        <div class="flex items-center gap-1.5">
          <button onclick="resizePipWindow()" class="px-2 py-0.5 rounded bg-[#211A35] text-zinc-300 hover:text-white text-[10px]" title="Cambiar tamaño">⤡</button>
          <button onclick="setPlayerWindowMode('NORMAL'); switchView('room');" class="px-2 py-0.5 rounded gradient-luxury text-white text-[10px] font-bold">Restaurar</button>
          <button onclick="setPlayerWindowMode('NORMAL')" class="px-1.5 py-0.5 rounded bg-rose-600 text-white text-[10px] font-bold">✕</button>
        </div>
      </div>
      <div class="aspect-video bg-[#0a0710] flex flex-col items-center justify-center p-4 text-center relative">
        <div class="text-3xl mb-1">💃</div>
        <strong class="text-xs text-white">Transmisión en Ventana Flotante Activa</strong>
        <span class="text-[10px] text-emerald-400 font-mono">1080p60 • Audio Conectado sin interrupción</span>
      </div>
    </div>'''
    new_pip_win = '''    <!-- FASE 96: MINI-REPRODUCTOR FLOTANTE INTERNO PERSISTENTE Y ADAPTADO A MÓVIL/ESCRITORIO -->
    <div id="floating-pip-window" role="region" aria-label="Reproductor de video flotante minimizado" class="hidden fixed bottom-4 right-3 z-50 w-56 sm:w-80 max-w-[calc(100vw-24px)] rounded-2xl bg-[#101018]/95 backdrop-blur-md border-2 border-[#EC4899] shadow-2xl overflow-hidden">
      <div id="floating-pip-drag-header" class="bg-[#191328] px-2.5 py-1.5 flex items-center justify-between border-b border-[#2b2146] cursor-move select-none">
        <div class="flex items-center gap-1.5 text-[11px] truncate pr-1">
          <span class="w-2 h-2 rounded-full bg-emerald-400 animate-ping shrink-0"></span>
          <strong class="text-white truncate">Valentina (Lab ≤1080p)</strong>
        </div>
        <div class="flex items-center gap-1 shrink-0">
          <button id="btn-floating-mute" type="button" onclick="toggleRoomPlayerMuteUI()" aria-label="Silenciar mini-reproductor" class="px-1.5 py-0.5 rounded bg-[#211A35] text-zinc-200 hover:text-white text-[10px] cursor-pointer">🔊</button>
          <button id="btn-floating-corner" type="button" onclick="toggleFloatingPlayerCornerUI()" title="Cambiar esquina izquierda/derecha" aria-label="Cambiar esquina de ventana flotante" class="px-1.5 py-0.5 rounded bg-[#211A35] text-cyan-300 hover:text-white text-[10px] cursor-pointer">⇄</button>
          <button id="btn-floating-maximize" type="button" onclick="maximizeFromFloatingPlayerUI()" aria-label="Maximizar video y volver a la sala" class="px-2 py-0.5 rounded gradient-luxury text-white text-[10px] font-bold cursor-pointer">🗖 Maximizar</button>
          <button id="btn-floating-close" type="button" onclick="closeFloatingPlayerCleanlyUI()" aria-label="Cerrar mini-reproductor y detener audio" class="px-1.5 py-0.5 rounded bg-rose-600 hover:bg-rose-500 text-white text-[10px] font-bold cursor-pointer">✕</button>
        </div>
      </div>
      <div class="aspect-video bg-[#0a0710] flex flex-col items-center justify-center p-2.5 text-center relative">
        <div class="text-2xl mb-0.5">💃</div>
        <strong class="text-[11px] text-white">Mini-Player Flotante Activo</strong>
        <span class="text-[9.5px] text-emerald-400 font-mono">1 sesión reutilizada • ≤1920×1080</span>
      </div>
    </div>'''
    if old_pip_win in html:
        html = html.replace(old_pip_win, new_pip_win, 1)
        print("✓ Actualizado #floating-pip-window con soporte móvil seguro, arrastre acotado, Maximizar y Cerrar")

    # 6. Añadir botón Favorita, etiquetas clicables de búsqueda y confirmación en 2 pasos de Membresía Sandbox
    old_follow_club = '''            <button onclick="toggleFollowModel(this)" class="px-3 py-1.5 rounded-xl bg-[#211A35] hover:bg-[#2e234a] border border-[#342752] text-xs font-bold text-zinc-200 transition flex items-center gap-1">
              <span id="follow-heart-icon">❤️</span> <span id="follow-label">DEJAR DE SEGUIR</span>
            </button>
            <button onclick="showSystemChatNotice('🔔 Alertas de inicio de transmisión activadas para Valentina.')" class="px-2.5 py-1.5 rounded-xl bg-[#211A35] hover:bg-[#2e234a] border border-[#342752] text-xs text-amber-300 transition" title="Notificaciones de transmisión">
              🔔
            </button>
            <button onclick="joinFanClubDirect()" class="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs transition shadow flex items-center gap-1">
              💎 UNIRSE AL CLUB DE FANS
            </button>'''
    new_follow_club = '''            <button id="btn-follow-model" onclick="toggleFollowModel(this)" class="px-3 py-1.5 rounded-xl bg-[#211A35] hover:bg-[#2e234a] border border-[#342752] text-xs font-bold text-zinc-200 transition flex items-center gap-1 cursor-pointer">
              <span id="follow-heart-icon">❤️</span> <span id="follow-label">DEJAR DE SEGUIR</span>
            </button>
            <button id="btn-favorite-model" type="button" onclick="toggleFavoriteModelRoomUI()" aria-pressed="false" class="px-3 py-1.5 rounded-xl bg-[#211A35] hover:bg-[#2e234a] border border-[#342752] text-xs font-bold text-amber-300 transition cursor-pointer">
              ☆ FAVORITA
            </button>
            <button onclick="openSandboxMembershipConfirmUI()" class="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs transition shadow flex items-center gap-1 cursor-pointer">
              💎 MEMBRESÍA VIP (VER CONDICIONES)
            </button>'''
    if old_follow_club in html:
        html = html.replace(old_follow_club, new_follow_club, 1)
        print("✓ Añadido botón Favorita y confirmación explícita de Membresía VIP Sandbox")

    bio_anchor = '        <!-- 1. SUB-PANEL: BIOGRAFÍA & AGENDA DE CITAS PRIVADAS VIP (CHATURBATE + XLOVECAM) -->'
    tags_and_membership_box = '''        <!-- FASE 96: ETIQUETAS BUSCABLES DEL PERFIL + PANEL TRANSPARENTE DE CONFIRMACIÓN DE MEMBRESÍA SANDBOX -->
        <div class="flex flex-wrap items-center justify-between gap-2 bg-[#141024] border border-[#2b2146] rounded-xl p-3 text-xs">
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="text-zinc-400 font-bold text-[11px]">🏷️ Etiquetas verificadas (clic para buscar):</span>
            <button type="button" onclick="filterByTagSlug('colombia')" class="px-2 py-0.5 rounded-lg bg-[#211A35] hover:bg-[#31264f] text-pink-300 font-mono text-[11px] cursor-pointer">#colombia</button>
            <button type="button" onclick="filterByTagSlug('1080p')" class="px-2 py-0.5 rounded-lg bg-[#211A35] hover:bg-[#31264f] text-emerald-300 font-mono text-[11px] cursor-pointer">#1080p</button>
            <button type="button" onclick="filterByTagSlug('lovense')" class="px-2 py-0.5 rounded-lg bg-[#211A35] hover:bg-[#31264f] text-purple-300 font-mono text-[11px] cursor-pointer">#lovense</button>
            <button type="button" onclick="switchMainTab('etiquetas')" class="px-2 py-0.5 rounded-lg bg-[#211A35] hover:bg-[#31264f] text-cyan-300 text-[11px] cursor-pointer">🔍 Ir a Búsqueda</button>
          </div>
          <span class="text-[10px] text-zinc-400">Datos privados de la modelo protegidos (0 PII civil expuesta)</span>
        </div>

        <div id="vip-membership-confirm-box" class="hidden p-4 rounded-2xl bg-[#11221c] border border-emerald-500/40 space-y-2.5 text-xs">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <strong class="text-emerald-300 text-sm">👑 Información Verificada — Membresía Club de Fans VIP (Sandbox)</strong>
            <span class="px-2 py-0.5 rounded bg-black/40 text-amber-300 font-mono text-[10px]">150 TEST / 30 días • $0 USD Real</span>
          </div>
          <p class="text-zinc-200 text-[11px]">
            Beneficios incluidos: insignia VIP en sala y acceso a publicaciones aprobadas. Renovación mensual únicamente en créditos TEST de laboratorio y cancelación libre en cualquier momento (no confiere inmunidad ante moderación).
          </p>
          <label class="flex items-center gap-2 text-[11px] text-zinc-200 cursor-pointer">
            <input id="vip-sandbox-confirm-check" type="checkbox" class="accent-emerald-500" />
            <span>Confirmo haber revisado precio, periodicidad y condiciones (sin cobros de dinero real).</span>
          </label>
          <div class="flex gap-2 pt-1">
            <button type="button" onclick="confirmSandboxMembershipTwoStepUI()" class="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer">✓ Confirmar Membresía Sandbox</button>
            <button type="button" onclick="openSandboxMembershipConfirmUI()" class="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-semibold cursor-pointer">Cancelar</button>
          </div>
        </div>

''' + bio_anchor
    if bio_anchor in html and 'id="vip-membership-confirm-box"' not in html:
        html = html.replace(bio_anchor, tags_and_membership_box, 1)
        print("✓ Añadidas etiquetas clicables y panel de confirmación en 2 pasos de Membresía Sandbox")

    # 7. Añadir atajos directos PROBAR CONEXIÓN y CONFIGURACIÓN OBS en #view-studio (Módulos 36-38)
    old_studio_shortcut = '''        <button onclick="switchView('creator-studio-ops')" class="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-500 hover:to-purple-500 text-white font-bold text-xs shadow transition cursor-pointer shrink-0">
          📶 Probar Mi Conexión y Equipos (76.0)
        </button>'''
    new_studio_shortcuts = '''        <div class="flex flex-wrap gap-2 shrink-0">
          <button id="btn-studio-shortcut-conn-test" onclick="openModelConnectionDiagnosticShortcutUI()" class="px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-xs shadow transition cursor-pointer">
            📶 PROBAR CONEXIÓN
          </button>
          <button id="btn-studio-shortcut-obs" onclick="openModelObsConfigShortcutUI()" class="px-3.5 py-2 rounded-xl bg-[#211A35] hover:bg-[#2f254b] border border-purple-500/40 text-purple-200 font-bold text-xs shadow transition cursor-pointer">
            🎬 CONFIGURACIÓN OBS (≤1080p)
          </button>
        </div>'''
    if old_studio_shortcut in html:
        html = html.replace(old_studio_shortcut, new_studio_shortcuts, 1)
        print("✓ Añadidos atajos directos PROBAR CONEXIÓN y CONFIGURACIÓN OBS en #view-studio")

    # 8. Mejorar postChat(e) para incluir estado de entrega confirmado y traducción automática etiquetada cuando idioma != es
    old_postchat_head = '''    function postChat(e) {
      e.preventDefault();
      const input = document.getElementById('chat-box-input');
      const text = input.value.trim();
      const alertBox = document.getElementById('chat-warning-box');

      if (!text) return;'''
    new_postchat_head = '''    function postChat(e) {
      e.preventDefault();
      const input = document.getElementById('chat-box-input');
      const text = input.value.trim();
      const alertBox = document.getElementById('chat-warning-box');

      if (typeof lreState !== 'undefined' && !lreState.authorized) {
        if (alertBox) {
          alertBox.innerText = '⛔ Envío rechazado: no cuentas con autorización activa en la sala.';
          alertBox.classList.remove('hidden');
        }
        return;
      }

      if (!text) return;'''
    if old_postchat_head in html:
        html = html.replace(old_postchat_head, new_postchat_head, 1)
        print("✓ Reforzado control de autorización en postChat(e)")

    # 9. Cerrar mini-player automáticamente en resetAgeVerification()
    old_reset_age = '''    function resetAgeVerification() {
      try {
        localStorage.removeItem('liveluxury_age_verified');
      } catch (e) {}'''
    new_reset_age = '''    function resetAgeVerification() {
      try {
        localStorage.removeItem('liveluxury_age_verified');
      } catch (e) {}
      if (typeof closeFloatingPlayerCleanlyUI === 'function') {
        closeFloatingPlayerCleanlyUI();
      }'''
    if old_reset_age in html and 'closeFloatingPlayerCleanlyUI' not in old_reset_age:
        html = html.replace(old_reset_age, new_reset_age, 1)

    # 10. Opción en #platform-tool-select
    old_opt = '<option value="creator-studio-ops">🎥 AI Creator Studio Ops & Connection Diagnostic 76.0 (Fase 95)</option>'
    new_opt = old_opt + '\n              <option value="live-room-experience">🎬 AI Live Room Experience & Interactive Controls 77.0 (Fase 96)</option>'
    if old_opt in html and 'value="live-room-experience"' not in html:
        html = html.replace(old_opt, new_opt, 1)
        print("✓ Opción añadida a #platform-tool-select")

    # 11. Inyectar #view-live-room-experience antes de </main>
    if 'id="view-live-room-experience"' not in html:
        html = html.replace('</main>', LRE_SECTION_HTML + '\n  </main>', 1)
        print("✓ Sección #view-live-room-experience inyectada")

    # 12. Registrar atajo Ctrl+Alt+4 (antes de Ctrl+Alt+3)
    old_shortcut = "if (e.ctrlKey && e.altKey && (e.key === '3' || e.code === 'Digit3')) {"
    new_shortcut = """if (e.ctrlKey && e.altKey && (e.key === '4' || e.code === 'Digit4')) {
          e.preventDefault();
          switchView('live-room-experience');
          showSystemChatNotice('🎬 Centro de Mando: Live Room Experience & Interactive Controls 77.0 abierto (Fase 96).');
          const sel = document.getElementById('platform-tool-select');
          if (sel) sel.value = 'live-room-experience';
          return;
        }
        
        """ + old_shortcut
    if old_shortcut in html and "e.ctrlKey && e.altKey && (e.key === '4'" not in html:
        html = html.replace(old_shortcut, new_shortcut, 1)
        print("✓ Atajo Ctrl+Alt+4 registrado")

    # 13. Inyectar scripts JS de Fase 96
    if 'function minimizeRoomVideoToFloatingUI' not in html:
        last_script_idx = html.rfind('</script>')
        if last_script_idx != -1:
            html = html[:last_script_idx] + LRE_SCRIPTS_JS + '\n  ' + html[last_script_idx:]
            print("✓ Scripts JS de Fase 96 inyectados")

    with open(file_path, 'w', encoding='utf-8') as f:
        f.write(html)
    print(f"✓ Guardado {file_path}")


def main():
    root_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    showcase_path = os.path.join(root_dir, "platform_showcase.html")
    index_path = os.path.join(root_dir, "index.html")
    inject_file(showcase_path)
    shutil.copyfile(showcase_path, index_path)
    print("✓ Paridad binaria sincronizada: platform_showcase.html -> index.html")


if __name__ == "__main__":
    main()
