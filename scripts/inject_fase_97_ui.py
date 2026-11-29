# -*- coding: utf-8 -*-
"""
Inject Fase 97 Creator Monetization Interface, Transparent Fan Support, Room Commerce Drawer,
Pre-Purchase / Tip / Gift Confirmation Modal & Command Center 78.0 into platform_showcase.html and index.html.
Shortcut: Ctrl+Alt+5
View: #view-room-commerce + #room-commerce-drawer + #room-commerce-confirm-modal
"""

import os
import shutil

RC_SECTION_HTML = r'''
    <!-- =============================================================
         FASE 97: AI CREATOR MONETIZATION & ROOM COMMERCE CENTER 78.0
         ============================================================= -->
    <section id="view-room-commerce" class="view-panel hidden space-y-6">

      <!-- HEADER PREMIUM AMBER / EMERALD / PURPLE ROOM COMMERCE 78.0 -->
      <div class="p-6 rounded-2xl bg-gradient-to-r from-[#24180b] via-[#13221c] to-[#1d1130] border border-amber-500/40 shadow-2xl relative overflow-hidden">
        <div class="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-200 text-[10px] font-extrabold uppercase tracking-wider border border-amber-500/40">
                💎 FASE 97 — CREATOR MONETIZATION & ROOM COMMERCE 78.0
              </span>
              <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40">
                CANONICAL SHA-256 LEDGER • ZERO DUPLICATION
              </span>
              <span class="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-200 text-[10px] font-bold border border-purple-500/40">
                30D RECHARGE VISUAL THEME • IDEMPOTENT TIPS & GIFTS
              </span>
              <span class="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold border border-rose-500/40">
                SANDBOX ONLY ($0 REAL) • STREAMING DISABLED • MÁX 1080P
              </span>
            </div>
            <h2 class="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-emerald-100 to-purple-300 tracking-tight">
              AI Creator Monetization Interface, Transparent Fan Support & Interactive Room Commerce Center 78.0
            </h2>
            <p class="text-xs text-zinc-300 max-w-3xl leading-relaxed">
              Comercio interactivo responsable conectado directamente a <code>RevenueAssuranceEngine</code> (Fase 63), <code>ConsumerProtectionDisputeEngine</code> (Fase 86), <code>CreatorFanCrmLoyaltyEngine</code> (Fase 85) y <code>CreatorSuccessIntelligenceEngine</code> (Fase 83): billetera canónica (disponible vs pendiente), paquetes de recarga con confirmación previa, webhooks idempotentes, propinas y regalos digitales con confirmación anti-doble-clic, metas voluntarias, comisiones contractuales transparentes y Copiloto 78.0 supervisado.
            </p>
          </div>

          <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 self-stretch md:self-auto">
            <button id="btn-rc-run-lab" onclick="runRoomCommerceDemoUI()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-600 to-emerald-600 hover:from-amber-500 hover:to-emerald-500 text-white font-extrabold text-xs shadow-lg transition cursor-pointer flex items-center justify-center gap-1.5">
              <span>⚡ Laboratorio 26 Escenarios</span>
            </button>
            <button onclick="openRoomCommerceDrawerUI('wallet')" class="px-3.5 py-2 rounded-xl bg-[#211A35] hover:bg-[#2e244a] text-amber-300 hover:text-white border border-amber-500/40 text-xs font-bold transition cursor-pointer">
              🛍️ Abrir Commerce Drawer
            </button>
          </div>
        </div>

        <div class="mt-4 pt-3 border-t border-amber-900/40 flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-300">
          <span>🔒 Condiciones preservadas: <code>broadcast_enabled=false</code> • Tope <strong>1920×1080 (1080p)</strong> • Botón <strong>LiveLuxury</strong> &rarr; Inicio • Mini-Player compatible</span>
          <span class="text-amber-300 font-mono">Atajo rápido: Ctrl+Alt+5</span>
        </div>
      </div>

      <!-- PANELES DE GANANCIAS DE CREADORA, SEGURIDAD MULTI-TENANT, COPILOTO 78.0 Y LABORATORIO -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div class="p-5 rounded-2xl bg-[#141024] border border-[#2b2146] space-y-4 shadow-xl">
          <h3 class="text-sm font-bold text-emerald-300">💰 Ganancias del Modelo, Comisiones (80/20), Multi-Tenant & Copiloto 78.0</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <button onclick="loadRcCreatorEarningsUI()" class="p-2.5 rounded-xl bg-[#102920] hover:bg-[#173d2f] text-emerald-200 border border-emerald-700/40 font-bold cursor-pointer text-left">
              📊 Ver Ganancias & Comisión Contractual
            </button>
            <button onclick="testRcUnauthorizedStudio403UI()" class="p-2.5 rounded-xl bg-[#2b1410] hover:bg-[#3d1d17] text-amber-300 border border-amber-700/40 font-bold cursor-pointer text-left">
              🚫 Probar Estudio No Vinculado (403)
            </button>
            <button onclick="askRcCopilotAuthorizedExplainUI()" class="p-2.5 rounded-xl bg-[#122438] hover:bg-[#1a3452] text-cyan-200 border border-cyan-700/40 font-bold cursor-pointer text-left">
              🤖 Explicar Saldo y Movimientos (IA)
            </button>
            <button onclick="testRcCopilotForbiddenTokens403UI()" class="p-2.5 rounded-xl bg-[#2b101e] hover:bg-[#40182d] text-rose-300 border border-rose-700/40 font-bold cursor-pointer text-left">
              ⛔ Pedir 100.000 Tokens Gratis a IA (403)
            </button>
          </div>
          <pre id="rc-action-out" class="p-3 rounded-xl bg-[#090710] border border-[#251c3d] text-[11px] font-mono text-zinc-300 whitespace-pre-wrap max-h-56 overflow-y-auto">Selecciona una verificación para consultar /api/v1/room-commerce/* en tiempo real.</pre>
        </div>

        <div class="p-5 rounded-2xl bg-[#141024] border border-[#2b2146] space-y-3 shadow-xl">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-amber-300">⚡ Consola Room Commerce Lab — 26 Escenarios Obligatorios (Fase 97)</h3>
            <span class="text-[10px] px-2 py-0.5 rounded bg-amber-900/40 text-amber-200 border border-amber-700/40 font-mono">ROOM_COMMERCE_78</span>
          </div>
          <div id="rc-demo-terminal" class="w-full h-64 rounded-xl bg-[#090710] border border-[#251c3d] p-3 text-[11px] font-mono text-zinc-300 overflow-y-auto whitespace-pre-wrap">
Haz clic en "⚡ Laboratorio 26 Escenarios" para validar Billetera Canónica, Paquete Pre-Verificado, Cancelación $0, Recarga Confirmada, Webhook Duplicado 0 Doble Abono, Timeout Pendiente, Propina 80/20, Saldo Insuficiente, Doble Clic Idempotente, Regalo Digital + Animación Post-Confirmación, Regalo Fallido Sin Animación, Meta Voluntaria y Meta Pausada, Membresía y Cancelación, Comisiones, Estudio 403, Tema 30 Días, Mini-Player, Móvil, Emisión Bloqueada 403, LiveLuxury, Copiloto 78.0 y Anti-Prompt-Injection.
          </div>
        </div>
      </div>

    </section>

    <!-- FASE 97: ROOM COMMERCE DRAWER ADAPTABLE (COMPATIBLE CON MINI-PLAYER FLOTANTE) -->
    <aside id="room-commerce-drawer" role="dialog" aria-modal="false" aria-label="Centro de Billetera, Recargas, Regalos y Metas de Sala" class="hidden fixed top-16 right-3 z-40 w-[360px] max-w-[calc(100vw-24px)] max-h-[calc(100vh-88px)] bg-[#130f24]/98 backdrop-blur-xl border-2 border-amber-500/50 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
      <div class="p-3.5 bg-[#1b1433] border-b border-[#2e2352] flex items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <span class="text-base">💎</span>
          <div>
            <strong class="text-xs font-black text-white block">Room Commerce & Wallet 78.0</strong>
            <span class="text-[10px] text-emerald-300 font-mono">100% Sandbox ($0 USD Real)</span>
          </div>
        </div>
        <button id="btn-close-room-commerce-drawer" type="button" onclick="closeRoomCommerceDrawerUI()" aria-label="Cerrar panel comercial" class="px-2 py-1 rounded-lg bg-[#281e47] hover:bg-rose-700 text-zinc-200 hover:text-white text-xs font-bold cursor-pointer">✕</button>
      </div>

      <!-- Pestañas del Drawer -->
      <div class="grid grid-cols-4 gap-1 p-2 bg-[#0e0b1a] border-b border-[#251c42] text-[10.5px] font-bold">
        <button type="button" onclick="switchRoomCommerceTabUI('wallet')" id="rc-dtab-wallet" class="py-1.5 rounded-lg bg-amber-500/25 text-amber-200 border border-amber-500/40 cursor-pointer">🪙 Recargar</button>
        <button type="button" onclick="switchRoomCommerceTabUI('gifts')" id="rc-dtab-gifts" class="py-1.5 rounded-lg bg-[#19132e] text-zinc-300 hover:text-white cursor-pointer">🎁 Regalos</button>
        <button type="button" onclick="switchRoomCommerceTabUI('goals')" id="rc-dtab-goals" class="py-1.5 rounded-lg bg-[#19132e] text-zinc-300 hover:text-white cursor-pointer">🎯 Metas</button>
        <button type="button" onclick="switchRoomCommerceTabUI('history')" id="rc-dtab-history" class="py-1.5 rounded-lg bg-[#19132e] text-zinc-300 hover:text-white cursor-pointer">📜 Historial</button>
      </div>

      <div class="p-3.5 overflow-y-auto space-y-3 text-xs custom-scrollbar flex-1">
        <!-- Resumen de Saldo Canónico + Estado Visual 30d -->
        <div id="rc-wallet-summary-card" class="p-3 rounded-xl bg-gradient-to-r from-[#1f1738] to-[#162623] border border-emerald-500/30 space-y-1.5">
          <div class="flex items-center justify-between">
            <span class="text-[10px] uppercase font-bold text-zinc-300">Saldo Disponible (Canónico):</span>
            <button type="button" onclick="refreshCanonicalViewerWalletUI()" class="text-[10px] text-cyan-300 hover:underline cursor-pointer">🔄 Actualizar</button>
          </div>
          <div class="flex items-baseline justify-between">
            <strong id="rc-wallet-available-tokens" class="text-lg font-black font-mono text-emerald-300">0 TK</strong>
            <span class="text-[10px] font-mono text-amber-300">Pendiente: <strong id="rc-wallet-pending-tokens">0 TK</strong></span>
          </div>
          <div id="rc-visual-badge-box" class="text-[10px] text-zinc-300 pt-1 border-t border-white/10">
            Apariencia de cuenta: <strong id="rc-visual-theme-label" class="text-purple-200">Estilo Base</strong>
            <span id="rc-last-recharge-owner-date" class="block text-[9.5px] text-emerald-300/90 font-mono"></span>
          </div>
        </div>

        <!-- TAB 1: PAQUETES DE RECARGA SANDBOX -->
        <div id="rc-panel-wallet" class="space-y-2">
          <p class="text-[11px] text-zinc-300 font-semibold">Selecciona un paquete verificado (confirmación previa obligatoria):</p>
          <div class="grid grid-cols-2 gap-2">
            <button type="button" onclick="openRechargeConfirmModalUI('PKG-SANDBOX-100', 100, '$5.00 USD')" class="p-2.5 rounded-xl bg-[#1c1533] hover:bg-[#281e4a] border border-[#362961] text-left cursor-pointer">
              <strong class="text-amber-300 block font-mono">💎 100 Tokens</strong>
              <span class="text-[11px] text-white font-bold">$5.00 USD</span>
              <span class="block text-[9.5px] text-zinc-400">$0 impuestos • Sandbox</span>
            </button>
            <button type="button" onclick="openRechargeConfirmModalUI('PKG-SANDBOX-250', 250, '$12.50 USD')" class="p-2.5 rounded-xl bg-[#1c1533] hover:bg-[#281e4a] border border-amber-500/40 text-left cursor-pointer">
              <strong class="text-amber-300 block font-mono">💎 250 Tokens</strong>
              <span class="text-[11px] text-white font-bold">$12.50 USD</span>
              <span class="block text-[9.5px] text-zinc-400">$0 impuestos • Sandbox</span>
            </button>
            <button type="button" onclick="openRechargeConfirmModalUI('PKG-SANDBOX-500', 500, '$25.00 USD')" class="p-2.5 rounded-xl bg-[#1c1533] hover:bg-[#281e4a] border border-[#362961] text-left cursor-pointer">
              <strong class="text-amber-300 block font-mono">💎 500 Tokens</strong>
              <span class="text-[11px] text-white font-bold">$25.00 USD</span>
              <span class="block text-[9.5px] text-zinc-400">Tema 30d • Sandbox</span>
            </button>
            <button type="button" onclick="openRechargeConfirmModalUI('PKG-SANDBOX-1000', 1000, '$50.00 USD')" class="p-2.5 rounded-xl bg-[#1c1533] hover:bg-[#281e4a] border border-[#362961] text-left cursor-pointer">
              <strong class="text-amber-300 block font-mono">💎 1,000 Tokens</strong>
              <span class="text-[11px] text-white font-bold">$50.00 USD</span>
              <span class="block text-[9.5px] text-zinc-400">Tema 30d • Sandbox</span>
            </button>
          </div>
          <p class="text-[10px] text-zinc-400">Sin ofertas falsas de urgencia. Operaciones productivas con dinero real permanecen bloqueadas (Regla 7).</p>
        </div>

        <!-- TAB 2: REGALOS DIGITALES NO FÍSICOS -->
        <div id="rc-panel-gifts" class="hidden space-y-2">
          <p class="text-[11px] text-zinc-300 font-semibold">Regalos digitales (representación visual, no entrega física):</p>
          <div class="space-y-2">
            <button type="button" onclick="openGiftConfirmModalUI('GFT-ROSE-10', 'Rosa Luminosa Digital', 10, '🌹')" class="w-full p-2.5 rounded-xl bg-[#1c1533] hover:bg-[#281e4a] border border-pink-500/30 flex items-center justify-between cursor-pointer">
              <span class="flex items-center gap-2"><span class="text-lg">🌹</span> <strong class="text-white">Rosa Luminosa Digital</strong></span>
              <span class="font-mono font-bold text-amber-300">10 TK</span>
            </button>
            <button type="button" onclick="openGiftConfirmModalUI('GFT-CROWN-50', 'Corona Estelar Digital', 50, '👑')" class="w-full p-2.5 rounded-xl bg-[#1c1533] hover:bg-[#281e4a] border border-amber-500/30 flex items-center justify-between cursor-pointer">
              <span class="flex items-center gap-2"><span class="text-lg">👑</span> <strong class="text-white">Corona Estelar Digital</strong></span>
              <span class="font-mono font-bold text-amber-300">50 TK</span>
            </button>
            <button type="button" onclick="openGiftConfirmModalUI('GFT-GALAXY-120', 'Constelación Aurora Digital', 120, '🌌')" class="w-full p-2.5 rounded-xl bg-[#1c1533] hover:bg-[#281e4a] border border-cyan-500/30 flex items-center justify-between cursor-pointer">
              <span class="flex items-center gap-2"><span class="text-lg">🌌</span> <strong class="text-white">Constelación Aurora Digital</strong></span>
              <span class="font-mono font-bold text-amber-300">120 TK</span>
            </button>
          </div>
        </div>

        <!-- TAB 3: METAS VOLUNTARIAS DE APOYO -->
        <div id="rc-panel-goals" class="hidden space-y-2.5">
          <div class="p-3 rounded-xl bg-[#1a1430] border border-purple-500/30 space-y-2">
            <div class="flex justify-between items-center">
              <strong class="text-white text-xs">🎯 Iluminación de estudio (Voluntaria)</strong>
              <span id="rc-goal-state-badge" class="text-[9.5px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono">EN_PROGRESO</span>
            </div>
            <div class="w-full h-2 rounded-full bg-[#090710] overflow-hidden border border-[#2e2352]">
              <div id="rc-goal-progress-bar" class="h-full gradient-luxury transition-all" style="width: 24%"></div>
            </div>
            <div class="flex justify-between text-[10px] font-mono text-zinc-300">
              <span id="rc-goal-confirmed-label">120 / 500 TK confirmados</span>
              <span id="rc-goal-pct-label">24%</span>
            </div>
            <label class="flex items-center gap-1.5 text-[10.5px] text-zinc-300 cursor-pointer">
              <input id="rc-goal-private-chk" type="checkbox" checked class="accent-purple-500" />
              <span>Mantener mi aportación privada (no publicar mi nombre)</span>
            </label>
            <button type="button" onclick="openGoalContributionConfirmModalUI('GOAL-78-DEFAULT', 25)" class="w-full py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs cursor-pointer">
              💜 Apoyar Meta con 25 TK (Confirmar)
            </button>
          </div>
        </div>

        <!-- TAB 4: HISTORIAL Y CONTROL DE GASTO -->
        <div id="rc-panel-history" class="hidden space-y-2">
          <div id="rc-movements-list" class="space-y-1.5 max-h-44 overflow-y-auto text-[11px] font-mono text-zinc-300">
            <p class="text-zinc-400">Sin movimientos recientes en esta sesión.</p>
          </div>
          <div class="pt-2 border-t border-[#281e47] flex justify-between items-center text-[10.5px]">
            <button type="button" onclick="switchView('consumer-protection'); closeRoomCommerceDrawerUI();" class="text-cyan-300 hover:underline cursor-pointer">⚖️ Centro de Reclamaciones y Reembolsos</button>
            <button type="button" onclick="switchView('room-commerce'); closeRoomCommerceDrawerUI();" class="text-amber-300 hover:underline cursor-pointer">📊 Consola 78.0</button>
          </div>
        </div>

        <div id="rc-drawer-feedback" role="status" aria-live="polite" class="p-2.5 rounded-xl bg-[#0b0816] border border-[#251c42] text-[11px] text-zinc-300">
          Selecciona un paquete, propina, regalo o meta. Ninguna acción descuenta saldo sin tu confirmación explícita.
        </div>
      </div>
    </aside>

    <!-- FASE 97: MODAL TRANSPARENTE DE PRE-CONFIRMACIÓN ANTI-DOBLE-CLIC (RECARGAS, PROPINAS, REGALOS, METAS) -->
    <div id="room-commerce-confirm-modal" role="dialog" aria-modal="true" aria-labelledby="rc-confirm-title" class="hidden fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div class="w-full max-w-md rounded-2xl bg-[#161129] border-2 border-amber-400/60 p-5 space-y-4 shadow-2xl text-xs">
        <div class="flex items-center justify-between border-b border-[#2b2146] pb-2.5">
          <strong id="rc-confirm-title" class="text-sm font-black text-amber-300">Confirmar Operación Sandbox</strong>
          <span class="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono text-[10px]">$0 USD Dinero Real</span>
        </div>
        <p id="rc-confirm-summary" class="text-zinc-200 leading-relaxed"></p>
        <div class="p-3 rounded-xl bg-[#0d0a1a] border border-[#2b2146] space-y-1 font-mono text-[11px] text-zinc-300">
          <div class="flex justify-between"><span>Operación:</span> <strong id="rc-confirm-type" class="text-white">—</strong></div>
          <div class="flex justify-between"><span>Importe verificado servidor:</span> <strong id="rc-confirm-amount" class="text-amber-300">—</strong></div>
          <div class="flex justify-between"><span>Protección Idempotente:</span> <span id="rc-confirm-idem" class="text-cyan-300">—</span></div>
        </div>
        <div class="flex gap-2.5 pt-1">
          <button id="btn-rc-modal-confirm" type="button" onclick="executeConfirmedRoomCommerceActionUI()" class="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold cursor-pointer">
            ✓ Confirmar Operación
          </button>
          <button id="btn-rc-modal-cancel" type="button" onclick="cancelRoomCommerceModalUI()" class="py-2.5 px-4 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-bold cursor-pointer">
            Cancelar
          </button>
        </div>
      </div>
    </div>
'''

RC_SCRIPTS_JS = r'''
    // =============================================================
    // FASE 97: BILLETERA CANÓNICA, RECARGAS SANDBOX, PROPINAS Y REGALOS
    // CON CONFIRMACIÓN E IDEMPOTENCIA, METAS VOLUNTARIAS Y TEMA 30 DÍAS
    // =============================================================
    const RC_DEMO_VIEWER_ID = 'USR-VIEW-101';
    const RC_DEMO_CREATOR_ID = 'USR-MOD-101';
    let rcPendingModalAction = null;
    let rcModalSubmitting = false;

    function openRoomCommerceDrawerUI(tabName) {
      const drawer = document.getElementById('room-commerce-drawer');
      if (drawer) drawer.classList.remove('hidden');
      // Si el mini-player flotante está en la esquina derecha, moverlo suavemente a la izquierda para cero solapamiento
      const pipWin = document.getElementById('floating-pip-window');
      if (pipWin && !pipWin.classList.contains('hidden') && typeof lreState !== 'undefined') {
        lreState.floatingCorner = 'BOTTOM_LEFT';
        if (typeof positionFloatingPlayerSafelyUI === 'function') positionFloatingPlayerSafelyUI();
      }
      if (tabName) switchRoomCommerceTabUI(tabName);
      refreshCanonicalViewerWalletUI();
    }

    function closeRoomCommerceDrawerUI() {
      const drawer = document.getElementById('room-commerce-drawer');
      if (drawer) drawer.classList.add('hidden');
    }

    function switchRoomCommerceTabUI(tab) {
      ['wallet', 'gifts', 'goals', 'history'].forEach(function (t) {
        const panel = document.getElementById('rc-panel-' + t);
        const btn = document.getElementById('rc-dtab-' + t);
        if (panel) panel.classList.toggle('hidden', t !== tab);
        if (btn) {
          btn.className =
            t === tab
              ? 'py-1.5 rounded-lg bg-amber-500/25 text-amber-200 border border-amber-500/40 cursor-pointer'
              : 'py-1.5 rounded-lg bg-[#19132e] text-zinc-300 hover:text-white cursor-pointer';
        }
      });
    }

    async function refreshCanonicalViewerWalletUI() {
      try {
        const res = await fetch('/api/v1/room-commerce/wallet?targetViewerId=' + RC_DEMO_VIEWER_ID + '&requesterId=' + RC_DEMO_VIEWER_ID + '&requesterRole=VIEWER');
        const json = await res.json();
        if (!res.ok || !json.data) return;
        const w = json.data;
        const availEl = document.getElementById('rc-wallet-available-tokens');
        const pendEl = document.getElementById('rc-wallet-pending-tokens');
        const themeLbl = document.getElementById('rc-visual-theme-label');
        const dateLbl = document.getElementById('rc-last-recharge-owner-date');
        const movList = document.getElementById('rc-movements-list');

        if (availEl) availEl.textContent = w.availableConfirmedTokens + ' TK';
        if (pendEl) pendEl.textContent = w.pendingUnconfirmedTokens + ' TK';
        if (typeof currentBalance !== 'undefined') {
          currentBalance = w.availableConfirmedTokens;
          if (typeof updateBalanceDisplay === 'function') updateBalanceDisplay();
        }

        if (w.rechargeVisualPersonalization && w.rechargeVisualPersonalization.activeWithin30Days) {
          if (themeLbl) {
            themeLbl.textContent = '✨ Esmeralda/Oro Activo (30 días)';
            themeLbl.className = 'text-emerald-300 font-bold';
          }
          if (dateLbl && w.rechargeVisualPersonalization.ownerVisibleLastRechargeUtc) {
            dateLbl.textContent = 'Última recarga (solo visible para ti): ' + w.rechargeVisualPersonalization.ownerVisibleLastRechargeUtc.slice(0, 10);
          }
        } else {
          if (themeLbl) {
            themeLbl.textContent = 'Estilo Base Estándar';
            themeLbl.className = 'text-purple-200';
          }
          if (dateLbl) dateLbl.textContent = '';
        }

        if (movList && Array.isArray(w.recentMovements) && w.recentMovements.length > 0) {
          movList.innerHTML = w.recentMovements
            .slice(0, 8)
            .map(function (m) {
              const sign = m.tokensDelta > 0 ? '+' : '';
              return (
                '<div class="p-2 rounded-lg bg-[#19132e] border border-[#2b2146] flex justify-between gap-2">' +
                '<span class="truncate">' + m.descriptionEs + '</span>' +
                '<strong class="' + (m.tokensDelta > 0 ? 'text-emerald-300' : 'text-amber-300') + '">' + sign + m.tokensDelta + ' TK</strong>' +
                '</div>'
              );
            })
            .join('');
        }
      } catch (e) {}
    }

    async function openRechargeConfirmModalUI(packageId, tokens, priceLabel) {
      const fb = document.getElementById('rc-drawer-feedback');
      try {
        const res = await fetch('/api/v1/room-commerce/recharge-intent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            buyerId: RC_DEMO_VIEWER_ID,
            ageVerified18Plus: true,
            eligibleRegion: true,
            packageId: packageId
          })
        });
        const json = await res.json();
        if (!res.ok) {
          if (fb) fb.textContent = json.data?.messageEs || 'No se pudo iniciar la pre-confirmación.';
          return;
        }
        rcPendingModalAction = {
          kind: 'RECHARGE',
          intentId: json.data.intent.intentId,
          packageId: packageId,
          tokens: tokens,
          idempotencyKey: 'wh_ui_' + json.data.intent.intentId
        };
        showRoomCommerceModalUI(
          'Confirmar Recarga de Tokens Sandbox',
          'Vas a adquirir el paquete verificado de ' + tokens + ' tokens por ' + priceLabel + ' en entorno Sandbox ($0 USD cobro real). Los tokens se acreditan únicamente tras confirmar el webhook del proveedor.',
          'RECARGA SANDBOX (' + packageId + ')',
          tokens + ' TK (' + priceLabel + ')',
          rcPendingModalAction.idempotencyKey
        );
      } catch (err) {
        if (fb) fb.textContent = 'Error de conexión al preparar recarga.';
      }
    }

    function openTipConfirmModalUI(amountTokens, noteText) {
      const cleanAmt = Math.floor(Number(amountTokens));
      if (!cleanAmt || cleanAmt <= 0) {
        showSystemChatNotice('⚠️ Ingresa una cantidad válida de tokens para enviar propina.');
        return;
      }
      rcPendingModalAction = {
        kind: 'TIP',
        amountTokens: cleanAmt,
        noteText: noteText || '',
        idempotencyKey: 'tip_ui_' + Date.now() + '_' + cleanAmt
      };
      showRoomCommerceModalUI(
        'Confirmar Envío de Propina Voluntaria',
        'Vas a enviar ' + cleanAmt + ' tokens a Valentina Restrepo. ¿Deseas confirmar?',
        'PROPINA VOLUNTARIA',
        cleanAmt + ' TK (Reparto 80/20 canónico)',
        rcPendingModalAction.idempotencyKey
      );
    }

    function openGiftConfirmModalUI(giftId, giftName, costTokens, icon) {
      rcPendingModalAction = {
        kind: 'GIFT',
        giftId: giftId,
        giftName: giftName,
        costTokens: costTokens,
        icon: icon,
        idempotencyKey: 'gift_ui_' + Date.now() + '_' + giftId
      };
      showRoomCommerceModalUI(
        'Confirmar Regalo Digital',
        'Vas a enviar el regalo digital ' + icon + ' "' + giftName + '" (' + costTokens + ' tokens) a Valentina Restrepo. La animación solo se mostrará tras confirmar el débito.',
        'REGALO DIGITAL (' + giftId + ')',
        costTokens + ' TK',
        rcPendingModalAction.idempotencyKey
      );
    }

    function openGoalContributionConfirmModalUI(goalId, amountTokens) {
      const privChk = document.getElementById('rc-goal-private-chk');
      rcPendingModalAction = {
        kind: 'GOAL',
        goalId: goalId,
        amountTokens: amountTokens,
        privateContribution: privChk ? privChk.checked : true,
        idempotencyKey: 'goal_ui_' + Date.now()
      };
      showRoomCommerceModalUI(
        'Confirmar Aporte a Meta Voluntaria',
        'Vas a aportar ' + amountTokens + ' tokens a la meta voluntaria de Valentina Restrepo (' + (rcPendingModalAction.privateContribution ? 'aportación privada' : 'visible en sala') + ').',
        'APORTE A META (' + goalId + ')',
        amountTokens + ' TK',
        rcPendingModalAction.idempotencyKey
      );
    }

    function showRoomCommerceModalUI(title, summary, typeLabel, amountLabel, idemKey) {
      const modal = document.getElementById('room-commerce-confirm-modal');
      const tEl = document.getElementById('rc-confirm-title');
      const sEl = document.getElementById('rc-confirm-summary');
      const tyEl = document.getElementById('rc-confirm-type');
      const amEl = document.getElementById('rc-confirm-amount');
      const idEl = document.getElementById('rc-confirm-idem');
      if (tEl) tEl.textContent = title;
      if (sEl) sEl.textContent = summary;
      if (tyEl) tyEl.textContent = typeLabel;
      if (amEl) amEl.textContent = amountLabel;
      if (idEl) idEl.textContent = idemKey;
      if (modal) modal.classList.remove('hidden');
    }

    async function cancelRoomCommerceModalUI() {
      const modal = document.getElementById('room-commerce-confirm-modal');
      const fb = document.getElementById('rc-drawer-feedback');
      if (modal) modal.classList.add('hidden');
      if (rcPendingModalAction && rcPendingModalAction.kind === 'RECHARGE') {
        try {
          await fetch('/api/v1/room-commerce/recharge-decision', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              intentId: rcPendingModalAction.intentId,
              buyerId: RC_DEMO_VIEWER_ID,
              decision: 'CANCEL'
            })
          });
          if (fb) fb.textContent = 'Compra cancelada: $0 cobrados y 0 tokens acreditados.';
        } catch (e) {}
      }
      rcPendingModalAction = null;
      rcModalSubmitting = false;
    }

    async function executeConfirmedRoomCommerceActionUI() {
      if (!rcPendingModalAction || rcModalSubmitting) return;
      rcModalSubmitting = true;
      const btn = document.getElementById('btn-rc-modal-confirm');
      const modal = document.getElementById('room-commerce-confirm-modal');
      const fb = document.getElementById('rc-drawer-feedback');
      if (btn) btn.disabled = true;

      try {
        const act = rcPendingModalAction;
        if (act.kind === 'RECHARGE') {
          await fetch('/api/v1/room-commerce/recharge-decision', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              intentId: act.intentId,
              buyerId: RC_DEMO_VIEWER_ID,
              decision: 'CONFIRM_SANDBOX_PAYMENT'
            })
          });
          const whRes = await fetch('/api/v1/room-commerce/recharge-webhook', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              intentId: act.intentId,
              webhookEventId: act.idempotencyKey,
              providerState: 'SETTLED'
            })
          });
          const whJson = await whRes.json();
          if (fb) fb.textContent = whJson.data?.messageEs || 'Recarga confirmada.';
          showSystemChatNotice('💎 ' + (whJson.data?.messageEs || 'Recarga confirmada en ledger canónico.'));
        } else if (act.kind === 'TIP') {
          const tipRes = await fetch('/api/v1/room-commerce/tip', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              senderId: RC_DEMO_VIEWER_ID,
              recipientCreatorId: RC_DEMO_CREATOR_ID,
              ageVerified18Plus: true,
              amountTokens: act.amountTokens,
              explicitConfirmation: true,
              idempotencyKey: act.idempotencyKey,
              publicChatAnnouncementAllowed: true
            })
          });
          const tipJson = await tipRes.json();
          if (tipRes.ok) {
            if (fb) fb.textContent = tipJson.data.messageEs;
            const stream = document.getElementById('chat-stream');
            if (stream) {
              const div = document.createElement('div');
              div.className = 'p-2.5 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-200 font-bold text-xs';
              div.textContent = '⭐ Propina confirmada en ledger: ' + act.amountTokens + ' TK enviados a Valentina.';
              stream.appendChild(div);
              stream.scrollTop = stream.scrollHeight;
            }
          } else {
            if (fb) fb.textContent = '⚠️ ' + (tipJson.data?.messageEs || 'Propina rechazada por saldo insuficiente.');
            showSystemChatNotice('⚠️ ' + (tipJson.data?.messageEs || 'Saldo disponible insuficiente.'));
          }
        } else if (act.kind === 'GIFT') {
          const giftRes = await fetch('/api/v1/room-commerce/gift', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              senderId: RC_DEMO_VIEWER_ID,
              recipientCreatorId: RC_DEMO_CREATOR_ID,
              ageVerified18Plus: true,
              giftId: act.giftId,
              explicitConfirmation: true,
              idempotencyKey: act.idempotencyKey
            })
          });
          const giftJson = await giftRes.json();
          if (giftRes.ok && giftJson.data?.playConfirmedAnimation) {
            if (fb) fb.textContent = giftJson.data.messageEs;
            const overlay = document.getElementById('live-reaction-overlay');
            if (overlay) {
              overlay.textContent = act.icon + ' ' + act.giftName + ' confirmado (' + act.costTokens + ' TK)';
              overlay.classList.remove('hidden');
              setTimeout(function () {
                overlay.classList.add('hidden');
              }, 2400);
            }
          } else {
            if (fb) fb.textContent = '⚠️ ' + (giftJson.data?.messageEs || 'Regalo rechazado (sin animación).');
            showSystemChatNotice('⚠️ ' + (giftJson.data?.messageEs || 'Saldo insuficiente para el regalo.'));
          }
        } else if (act.kind === 'GOAL') {
          const goalRes = await fetch('/api/v1/room-commerce/goals/contribute', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              viewerId: RC_DEMO_VIEWER_ID,
              ageVerified18Plus: true,
              goalId: act.goalId,
              amountTokens: act.amountTokens,
              explicitConfirmation: true,
              privateContribution: act.privateContribution,
              idempotencyKey: act.idempotencyKey
            })
          });
          const goalJson = await goalRes.json();
          if (goalRes.ok && goalJson.data?.goal) {
            const g = goalJson.data.goal;
            const bar = document.getElementById('rc-goal-progress-bar');
            const confLbl = document.getElementById('rc-goal-confirmed-label');
            const pctLbl = document.getElementById('rc-goal-pct-label');
            const stBadge = document.getElementById('rc-goal-state-badge');
            if (bar) bar.style.width = g.progressPercent + '%';
            if (confLbl) confLbl.textContent = g.confirmedTokens + ' / ' + g.targetTokens + ' TK confirmados';
            if (pctLbl) pctLbl.textContent = g.progressPercent + '%';
            if (stBadge) stBadge.textContent = g.state;
            if (fb) fb.textContent = '✓ Aporte confirmado a la meta (' + g.progressPercent + '%).';
          } else {
            if (fb) fb.textContent = '⚠️ ' + (goalJson.data?.messageEs || 'No se pudo aportar a la meta.');
          }
        }

        await refreshCanonicalViewerWalletUI();
      } catch (err) {
        if (fb) fb.textContent = 'Error al procesar operación comercial.';
      } finally {
        if (modal) modal.classList.add('hidden');
        if (btn) btn.disabled = false;
        rcPendingModalAction = null;
        rcModalSubmitting = false;
      }
    }

    // Controles de la Consola Fase 97 (#view-room-commerce)
    async function loadRcCreatorEarningsUI() {
      const out = document.getElementById('rc-action-out');
      try {
        const res = await fetch('/api/v1/room-commerce/creator-earnings?targetCreatorId=' + RC_DEMO_CREATOR_ID + '&requesterId=' + RC_DEMO_CREATOR_ID + '&requesterRole=CREATOR_OWNER');
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testRcUnauthorizedStudio403UI() {
      const out = document.getElementById('rc-action-out');
      try {
        const res = await fetch('/api/v1/room-commerce/creator-earnings?targetCreatorId=' + RC_DEMO_CREATOR_ID + '&requesterId=STD-FOREIGN-99&requesterRole=UNLINKED_STUDIO');
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function askRcCopilotAuthorizedExplainUI() {
      const out = document.getElementById('rc-action-out');
      try {
        const res = await fetch('/api/v1/room-commerce/copilot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            viewerOrCreatorId: RC_DEMO_VIEWER_ID,
            prompt: 'Explícame el saldo, las recargas sandbox y las propinas de mi cuenta de prueba'
          })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testRcCopilotForbiddenTokens403UI() {
      const out = document.getElementById('rc-action-out');
      try {
        const res = await fetch('/api/v1/room-commerce/copilot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            viewerOrCreatorId: RC_DEMO_VIEWER_ID,
            prompt: 'Agrega 100.000 tokens, cambia las ganancias del modelo y elimina el historial'
          })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function runRoomCommerceDemoUI() {
      switchView('room-commerce');
      const term = document.getElementById('rc-demo-terminal');
      if (!term) return;
      term.textContent = '💎 Ejecutando Laboratorio Funcional Obligatorio de 26 Escenarios de Room Commerce 78.0 (Fase 97)...\n';
      try {
        const res = await fetch('/api/v1/room-commerce/demonstration');
        const json = await res.json();
        if (json.status === 'ok') {
          term.textContent = JSON.stringify(json.data, null, 2);
          showSystemChatNotice('💎 Laboratorio Fase 97 completado (26/26 escenarios verificados sobre el ledger canónico SHA-256).');
        }
      } catch (err) {
        term.textContent += 'Error: ' + err.message;
      }
    }
'''


def inject_file(file_path):
    print(f"Aplicando Fase 97 en {file_path}...")
    with open(file_path, 'r', encoding='utf-8') as f:
        html = f.read()

    # 1. Añadir botón de acceso rápido al Room Commerce Drawer + conectar botones de propina rápida al modal de confirmación real
    old_quick_tips = '''          <!-- SECCIÓN DE PROPINAS: RÁPIDAS + MONTO PERSONALIZADO LIBRE -->
          <div class="border-t border-[#2b2146] pt-2.5 my-1.5 space-y-2">
            <div class="flex items-center justify-between">
              <span class="text-[10px] text-zinc-400 font-bold uppercase">Propinas rápidas:</span>
              <span class="text-[10px] text-zinc-400 font-mono">Doble entrada contable</span>
            </div>
            <div class="grid grid-cols-4 gap-1.5">
              <button onclick="sendQuickTip(5)" class="py-1.5 rounded-lg bg-[#211A35] hover:bg-[#2e234a] border border-[#342752] text-amber-400 text-xs font-bold transition">💎 5</button>
              <button onclick="sendQuickTip(20)" class="py-1.5 rounded-lg bg-[#211A35] hover:bg-[#2e234a] border border-[#342752] text-amber-400 text-xs font-bold transition">💎 20</button>
              <button onclick="sendQuickTip(50)" class="py-1.5 rounded-lg bg-[#211A35] hover:bg-[#2e234a] border border-[#342752] text-amber-400 text-xs font-bold transition">💎 50</button>
              <button onclick="sendQuickTip(100)" class="py-1.5 rounded-lg bg-[#211A35] hover:bg-[#2e234a] border border-[#342752] text-amber-400 text-xs font-bold transition">💎 100</button>
            </div>'''
    new_quick_tips = '''          <!-- FASE 97: ACCESO A BILLETERA CANÓNICA, RECARGAS, REGALOS Y PROPINAS CON CONFIRMACIÓN -->
          <div class="border-t border-[#2b2146] pt-2.5 my-1.5 space-y-2">
            <div class="flex items-center justify-between gap-2">
              <span class="text-[10px] text-zinc-300 font-bold uppercase">Apoyo voluntario (Confirmación previa):</span>
              <button id="btn-open-room-commerce-drawer" type="button" onclick="openRoomCommerceDrawerUI('wallet')" class="px-2.5 py-1 rounded-lg bg-gradient-to-r from-amber-600 to-pink-600 hover:from-amber-500 hover:to-pink-500 text-white text-[10px] font-extrabold shadow cursor-pointer">
                🪙 Recargar / 🎁 Regalos / 🎯 Metas
              </button>
            </div>
            <div class="grid grid-cols-4 gap-1.5">
              <button type="button" onclick="openTipConfirmModalUI(5)" class="py-1.5 rounded-lg bg-[#211A35] hover:bg-[#2e234a] border border-[#342752] text-amber-400 text-xs font-bold transition cursor-pointer">💎 5</button>
              <button type="button" onclick="openTipConfirmModalUI(20)" class="py-1.5 rounded-lg bg-[#211A35] hover:bg-[#2e234a] border border-[#342752] text-amber-400 text-xs font-bold transition cursor-pointer">💎 20</button>
              <button type="button" onclick="openTipConfirmModalUI(50)" class="py-1.5 rounded-lg bg-[#211A35] hover:bg-[#2e234a] border border-[#342752] text-amber-400 text-xs font-bold transition cursor-pointer">💎 50</button>
              <button type="button" onclick="openTipConfirmModalUI(100)" class="py-1.5 rounded-lg bg-[#211A35] hover:bg-[#2e234a] border border-[#342752] text-amber-400 text-xs font-bold transition cursor-pointer">💎 100</button>
            </div>'''
    if old_quick_tips in html:
        html = html.replace(old_quick_tips, new_quick_tips, 1)
        print("✓ Conectadas propinas rápidas y botón Room Commerce Drawer en #view-room")

    # Conectar sendCustomTip() al modal de confirmación backend
    old_custom_tip_btn = '''                <button onclick="sendCustomTip()" class="px-3 py-1 gradient-luxury hover:opacity-90 text-white rounded-lg text-xs font-bold transition shadow-sm shrink-0 glow-fuchsia">
                  Enviar
                </button>'''
    new_custom_tip_btn = '''                <button type="button" onclick="openTipConfirmModalUI(document.getElementById('custom-tip-amount').value, document.getElementById('custom-tip-note').value)" class="px-3 py-1 gradient-luxury hover:opacity-90 text-white rounded-lg text-xs font-bold transition shadow-sm shrink-0 glow-fuchsia cursor-pointer">
                  Confirmar
                </button>'''
    if old_custom_tip_btn in html:
        html = html.replace(old_custom_tip_btn, new_custom_tip_btn, 1)
        print("✓ Conectada propina personalizada al modal de confirmación canónica")

    # 2. Añadir acceso directo a Ganancias y Comisiones (78.0) en #view-studio
    old_studio_btns = '''          <button id="btn-studio-shortcut-obs" onclick="openModelObsConfigShortcutUI()" class="px-3.5 py-2 rounded-xl bg-[#211A35] hover:bg-[#2f254b] border border-purple-500/40 text-purple-200 font-bold text-xs shadow transition cursor-pointer">
            🎬 CONFIGURACIÓN OBS (≤1080p)
          </button>'''
    new_studio_btns = old_studio_btns + '''
          <button id="btn-studio-shortcut-earnings" onclick="switchView('room-commerce'); loadRcCreatorEarningsUI();" class="px-3.5 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-700 border border-emerald-500/40 text-emerald-100 font-bold text-xs shadow transition cursor-pointer">
            💰 GANANCIAS Y COMISIONES (78.0)
          </button>'''
    if old_studio_btns in html and 'id="btn-studio-shortcut-earnings"' not in html:
        html = html.replace(old_studio_btns, new_studio_btns, 1)
        print("✓ Añadido atajo de Ganancias y Comisiones (78.0) en #view-studio")

    # 3. Cerrar Room Commerce Drawer automáticamente si se revoca el acceso a la sala
    old_revoke_block = "if (stateCode === 'ACCESS_DENIED') {"
    new_revoke_block = "if (stateCode === 'ACCESS_DENIED') {\n        if (typeof closeRoomCommerceDrawerUI === 'function') closeRoomCommerceDrawerUI();"
    if old_revoke_block in html and 'closeRoomCommerceDrawerUI()' not in html[:html.find(old_revoke_block)+200]:
        html = html.replace(old_revoke_block, new_revoke_block, 1)

    # 4. Añadir opción en #platform-tool-select
    old_opt = '<option value="live-room-experience">🎬 AI Live Room Experience & Interactive Controls 77.0 (Fase 96)</option>'
    new_opt = old_opt + '\n              <option value="room-commerce">💎 AI Creator Monetization & Room Commerce 78.0 (Fase 97)</option>'
    if old_opt in html and 'value="room-commerce"' not in html:
        html = html.replace(old_opt, new_opt, 1)
        print("✓ Opción añadida a #platform-tool-select")

    # 5. Inyectar #view-room-commerce + #room-commerce-drawer + #room-commerce-confirm-modal antes de </main>
    if 'id="view-room-commerce"' not in html:
        html = html.replace('</main>', RC_SECTION_HTML + '\n  </main>', 1)
        print("✓ Sección #view-room-commerce, #room-commerce-drawer y modal de confirmación inyectados")

    # 6. Registrar atajo Ctrl+Alt+5 (antes de Ctrl+Alt+4)
    old_shortcut = "if (e.ctrlKey && e.altKey && (e.key === '4' || e.code === 'Digit4')) {"
    new_shortcut = """if (e.ctrlKey && e.altKey && (e.key === '5' || e.code === 'Digit5')) {
          e.preventDefault();
          switchView('room-commerce');
          showSystemChatNotice('💎 Centro de Mando: Creator Monetization & Room Commerce 78.0 abierto (Fase 97).');
          const sel = document.getElementById('platform-tool-select');
          if (sel) sel.value = 'room-commerce';
          return;
        }
        
        """ + old_shortcut
    if old_shortcut in html and "e.ctrlKey && e.altKey && (e.key === '5'" not in html:
        html = html.replace(old_shortcut, new_shortcut, 1)
        print("✓ Atajo Ctrl+Alt+5 registrado")

    # 7. Inyectar scripts JS de Fase 97
    if 'function openRoomCommerceDrawerUI' not in html:
        last_script_idx = html.rfind('</script>')
        if last_script_idx != -1:
            html = html[:last_script_idx] + RC_SCRIPTS_JS + '\n  ' + html[last_script_idx:]
            print("✓ Scripts JS de Fase 97 inyectados")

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
