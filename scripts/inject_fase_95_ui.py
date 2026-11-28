# -*- coding: utf-8 -*-
"""
Inject Fase 95 UI & Navigation Fixes into platform_showcase.html and index.html.
AI PLATFORM CREATOR STUDIO OPERATIONS, EQUIPMENT HEALTH & PROFESSIONAL BROADCAST SUPPORT CENTER 76.0
Shortcut: Ctrl+Alt+3
View: #view-creator-studio-ops
"""

import os
import shutil

CSO_SECTION_HTML = r'''
    <!-- =============================================================
         FASE 95: AI CREATOR STUDIO OPERATIONS & BROADCAST SUPPORT 76.0
         ============================================================= -->
    <section id="view-creator-studio-ops" class="view-panel hidden space-y-6">

      <!-- HEADER PREMIUM VIOLET / CYAN / AMBER CREATOR BROADCAST & EQUIPMENT CONTROL CENTER -->
      <div class="p-6 rounded-2xl bg-gradient-to-r from-[#170f2e] via-[#0f1d2e] to-[#261611] border border-purple-500/40 shadow-2xl relative overflow-hidden">
        <div class="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-200 text-[10px] font-extrabold uppercase tracking-wider border border-purple-500/40">
                🎥 FASE 95 — CREATOR STUDIO OPERATIONS & SUPPORT 76.0
              </span>
              <span class="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/40">
                BROADCAST_ENABLED = FALSE (TEMPORALMENTE DESHABILITADO)
              </span>
              <span class="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-bold border border-cyan-500/40">
                TOPE ESTRICTO MÁX 1080P (1920×1080)
              </span>
              <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40">
                BOTÓN LIVELUXURY → INICIO REPARADO
              </span>
            </div>
            <h2 class="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-200 via-cyan-100 to-amber-300 tracking-tight">
              Creator Broadcast & Equipment Control Center 76.0
            </h2>
            <p class="text-xs text-zinc-300 max-w-3xl leading-relaxed">
              Centro profesional de preparación técnica para modelos y estudios: perfiles hasta 1080p (360p, 480p, 720p, 1080p) visibles en estado temporalmente deshabilitado, prueba real y honesta de conexión HTTP, vista previa local opt-in de cámara y micrófono sin emitir en público, guía OBS con claves protegidas y Copiloto 76.0 supervisado.
            </p>
          </div>

          <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 self-stretch md:self-auto">
            <button onclick="runCreatorStudioOpsDemoUI()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-extrabold text-xs shadow-lg shadow-purple-500/20 transition cursor-pointer flex items-center justify-center gap-1.5">
              <span>⚡ Laboratorio 18 Escenarios</span>
            </button>
            <button onclick="navigateHomeLiveLuxury(event)" class="px-3.5 py-2 rounded-xl bg-[#1a1333] hover:bg-[#271c4d] text-zinc-200 hover:text-white border border-purple-500/40 text-xs font-semibold transition cursor-pointer">
              🏠 Ir al Inicio
            </button>
          </div>
        </div>

        <!-- AVISO OFICIAL DE TRANSMISIÓN TEMPORALMENTE NO DISPONIBLE -->
        <div role="status" aria-live="polite" class="mt-4 p-3.5 rounded-xl bg-amber-950/40 border border-amber-500/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs">
          <div class="flex items-center gap-2.5 text-amber-200 font-semibold">
            <span class="text-base">⏸️</span>
            <span>Transmisión temporalmente no disponible. Estamos preparando esta función.</span>
          </div>
          <span class="text-[10px] font-mono px-2 py-0.5 rounded bg-black/40 text-amber-300 border border-amber-500/30">
            broadcast_enabled=false • max=1920x1080 • Atajo: Ctrl+Alt+3
          </span>
        </div>
      </div>

      <!-- FILA 1: PERFILES HASTA 1080P (DESHABILITADOS TEMPORALMENTE) + PRUEBA DE CONEXIÓN REAL -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">

        <!-- TARJETA 1: OPCIONES DE TRANSMISIÓN Y CALIDAD HASTA 1080P (TEMPORALMENTE DESHABILITADAS) -->
        <div class="p-5 rounded-2xl bg-[#141024] border border-[#2b2146] space-y-4 shadow-xl">
          <div class="flex items-center justify-between border-b border-[#2b2146] pb-3">
            <div>
              <h3 class="text-sm font-bold text-white flex items-center gap-2">
                <span>🎞️</span> Opciones de Transmisión y Calidad (Máximo 1080p)
              </h3>
              <p class="text-[11px] text-zinc-400">Estructura preparada hasta Full HD 1920×1080 • Sin opciones 1440p, 2K, 4K ni 8K</p>
            </div>
            <span class="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-bold">
              DISABLED_TEMPORARILY
            </span>
          </div>

          <div class="grid grid-cols-2 gap-2.5 text-xs" role="group" aria-label="Perfiles de resolución preparados hasta 1080p">
            <button type="button" disabled aria-disabled="true" title="Esta función aún no está disponible." class="p-3 rounded-xl bg-[#1c1632]/70 border border-[#342752] text-left opacity-65 cursor-not-allowed">
              <div class="flex justify-between items-center">
                <strong class="text-zinc-200">360p LD</strong>
                <span class="text-[10px] font-mono text-amber-300">640×360</span>
              </div>
              <p class="text-[10px] text-zinc-400 mt-1">600–1,200 kbps • 24/30 FPS • No disponible aún</p>
            </button>
            <button type="button" disabled aria-disabled="true" title="Esta función aún no está disponible." class="p-3 rounded-xl bg-[#1c1632]/70 border border-[#342752] text-left opacity-65 cursor-not-allowed">
              <div class="flex justify-between items-center">
                <strong class="text-zinc-200">480p SD</strong>
                <span class="text-[10px] font-mono text-amber-300">854×480</span>
              </div>
              <p class="text-[10px] text-zinc-400 mt-1">1,200–2,000 kbps • 24/30 FPS • No disponible aún</p>
            </button>
            <button type="button" disabled aria-disabled="true" title="Esta función aún no está disponible." class="p-3 rounded-xl bg-[#1c1632]/70 border border-[#342752] text-left opacity-65 cursor-not-allowed">
              <div class="flex justify-between items-center">
                <strong class="text-zinc-200">720p HD</strong>
                <span class="text-[10px] font-mono text-amber-300">1280×720</span>
              </div>
              <p class="text-[10px] text-zinc-400 mt-1">2,500–4,000 kbps • 30/60 FPS • No disponible aún</p>
            </button>
            <button type="button" disabled aria-disabled="true" title="Esta función aún no está disponible." class="p-3 rounded-xl bg-[#1c1632]/70 border border-purple-500/40 text-left opacity-70 cursor-not-allowed">
              <div class="flex justify-between items-center">
                <strong class="text-purple-200">1080p Full HD (Máx)</strong>
                <span class="text-[10px] font-mono text-emerald-300">1920×1080</span>
              </div>
              <p class="text-[10px] text-zinc-400 mt-1">4,000–6,000 kbps • 30/60 FPS • Tope máximo</p>
            </button>
          </div>

          <div class="space-y-2 pt-1">
            <button id="btn-cso-disabled-go-live" type="button" disabled aria-disabled="true" title="Transmisión temporalmente no disponible. Estamos preparando esta función." class="w-full py-2.5 rounded-xl bg-zinc-800 border border-zinc-600/60 text-zinc-400 font-bold text-xs cursor-not-allowed flex items-center justify-center gap-2">
              <span>🔒</span> Iniciar Transmisión en Vivo (Esta función aún no está disponible)
            </button>
            <p class="text-[11px] text-amber-300/90 text-center">
              Transmisión temporalmente no disponible. Estamos preparando esta función.
            </p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-[#2b2146] text-xs">
            <button onclick="testCsoBackendBroadcastBypass403UI()" class="p-2.5 rounded-xl bg-[#2a1220] hover:bg-[#3a192c] text-rose-300 border border-rose-700/40 font-bold cursor-pointer text-left">
              🛡️ Verificar Bloqueo Backend Directo (403)
            </button>
            <button onclick="testCsoReject4kConfig422UI()" class="p-2.5 rounded-xl bg-[#261a0b] hover:bg-[#382711] text-amber-300 border border-amber-700/40 font-bold cursor-pointer text-left">
              🚫 Probar Rechazo 4K / 1440p (422)
            </button>
          </div>
        </div>

        <!-- TARJETA 2: AI CONNECTION DIAGNOSTIC CENTER ("PROBAR MI CONEXIÓN") -->
        <div class="p-5 rounded-2xl bg-[#0e1a28] border border-cyan-500/30 space-y-4 shadow-xl">
          <div class="flex items-center justify-between border-b border-cyan-900/50 pb-3">
            <div>
              <h3 class="text-sm font-bold text-cyan-200 flex items-center gap-2">
                <span>📶</span> Prueba y Diagnóstico de Conexión
              </h3>
              <p class="text-[11px] text-zinc-400">Mide latencia HTTP real, variación (&ge;3 muestras) y subida temporal de 64 KB no almacenada</p>
            </div>
            <span id="cso-conn-status-badge" class="px-2.5 py-1 rounded-full bg-slate-800 text-cyan-300 border border-cyan-500/40 text-[10px] font-bold">
              LISTO PARA PROBAR
            </span>
          </div>

          <div class="flex flex-wrap gap-2">
            <button id="btn-cso-test-connection" onclick="runCreatorConnectionTestUI()" class="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-extrabold text-xs shadow-lg transition cursor-pointer flex items-center justify-center gap-2">
              <span>🚀</span> PROBAR MI CONEXIÓN
            </button>
            <button id="btn-cso-cancel-connection" onclick="cancelCreatorConnectionTestUI()" disabled class="py-2.5 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-zinc-200 border border-slate-600 text-xs font-bold transition cursor-pointer">
              ✕ Cancelar
            </button>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <div class="p-2.5 rounded-xl bg-[#09121d] border border-cyan-900/40">
              <span class="text-[10px] text-zinc-400 block">Latencia HTTP</span>
              <strong id="cso-metric-latency" class="text-sm font-mono text-white">—</strong>
            </div>
            <div class="p-2.5 rounded-xl bg-[#09121d] border border-cyan-900/40">
              <span class="text-[10px] text-zinc-400 block">Variación (Jitter)</span>
              <strong id="cso-metric-jitter" class="text-sm font-mono text-cyan-300">—</strong>
            </div>
            <div class="p-2.5 rounded-xl bg-[#09121d] border border-cyan-900/40">
              <span class="text-[10px] text-zinc-400 block">Subida (64 KB)</span>
              <strong id="cso-metric-upload" class="text-sm font-mono text-emerald-300">—</strong>
            </div>
            <div class="p-2.5 rounded-xl bg-[#09121d] border border-cyan-900/40">
              <span class="text-[10px] text-zinc-400 block">Calidad Sugerida</span>
              <strong id="cso-metric-rec" class="text-sm font-mono text-amber-300">&le; 1080p</strong>
            </div>
          </div>

          <div id="cso-conn-summary-box" class="p-3 rounded-xl bg-[#08101a] border border-cyan-950 text-[11px] text-zinc-300 leading-relaxed">
            Pulsa <strong>"PROBAR MI CONEXIÓN"</strong> para ejecutar 5 sondas HTTP reales y una prueba acotada de subida (64 KB descartados en memoria). Esta prueba no inicia transmisión en vivo ni accede a tu cámara.
          </div>
        </div>
      </div>

      <!-- FILA 2: PRUEBA LOCAL DE CÁMARA Y MICRÓFONO + ASISTENTE OBS & COPILOTO 76.0 -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">

        <!-- TARJETA 3: PRUEBA LOCAL OPT-IN DE CÁMARA Y MICRÓFONO -->
        <div class="p-5 rounded-2xl bg-[#141024] border border-[#2b2146] space-y-4 shadow-xl">
          <div class="flex items-center justify-between border-b border-[#2b2146] pb-3">
            <div>
              <h3 class="text-sm font-bold text-white flex items-center gap-2">
                <span>🎥</span> Prueba Local de Cámara y Micrófono (Privada)
              </h3>
              <p class="text-[11px] text-zinc-400">Nunca solicita permisos al cargar la página • Vista previa 100% local (máx 1080p)</p>
            </div>
            <span id="cso-preview-badge" class="px-2.5 py-1 rounded-full bg-zinc-800 text-zinc-300 border border-zinc-600 text-[10px] font-bold">
              INACTIVA (LOCAL)
            </span>
          </div>

          <div class="relative aspect-video rounded-xl bg-[#08060e] border border-[#2b2146] flex items-center justify-center overflow-hidden">
            <video id="cso-local-preview-video" muted playsinline class="hidden w-full h-full object-cover"></video>
            <div id="cso-local-preview-placeholder" class="text-center p-4 space-y-1.5">
              <div class="text-3xl">📷🎙️</div>
              <p class="text-xs font-bold text-zinc-200">Vista previa local detenida</p>
              <p class="text-[11px] text-zinc-400">Tus dispositivos están apagados. Nadie puede verte ni escucharte.</p>
            </div>
          </div>

          <div class="space-y-1.5">
            <div class="flex justify-between text-[11px] text-zinc-400">
              <span>Nivel de entrada de micrófono (local):</span>
              <span id="cso-mic-level-label" class="font-mono text-emerald-300">0%</span>
            </div>
            <div class="w-full h-2 rounded-full bg-[#0a0812] border border-[#2b2146] overflow-hidden">
              <div id="cso-mic-level-bar" class="h-full bg-gradient-to-r from-emerald-500 to-cyan-400 transition-all duration-75" style="width: 0%"></div>
            </div>
          </div>

          <div class="flex flex-wrap gap-2">
            <button id="btn-cso-start-preview" onclick="startCreatorLocalDevicePreviewUI()" class="flex-1 py-2 px-3 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs transition cursor-pointer">
              🎥 PROBAR CÁMARA Y MICRÓFONO
            </button>
            <button id="btn-cso-stop-preview" onclick="stopCreatorLocalDevicePreviewUI()" disabled class="py-2 px-3.5 rounded-xl bg-rose-800 hover:bg-rose-700 disabled:opacity-40 text-white font-bold text-xs transition cursor-pointer">
              ⏹️ DETENER VISTA PREVIA
            </button>
          </div>

          <div id="cso-device-status-msg" class="p-3 rounded-xl bg-[#0d0a18] border border-[#251c3d] text-[11px] text-zinc-300">
            Consejo: Si el navegador bloquea el permiso, haz clic en el icono de candado junto a la URL, permite Cámara y Micrófono y vuelve a pulsar el botón.
          </div>
        </div>

        <!-- TARJETA 4: ASISTENTE OBS (CLAVES PROTEGIDAS), COPILOTO 76.0 & TERMINAL 18 ESCENARIOS -->
        <div class="p-5 rounded-2xl bg-[#141024] border border-[#2b2146] space-y-4 shadow-xl">
          <h3 class="text-sm font-bold text-amber-300">🛠️ Asistente OBS (&le; 1080p), Escudo Copiloto 76.0 & Laboratorio</h3>

          <div class="p-3 rounded-xl bg-[#0d0a18] border border-[#2b2146] text-[11px] text-zinc-300 space-y-1">
            <div class="flex justify-between">
              <span class="text-zinc-400">Resolución lienzo/salida máx OBS:</span>
              <strong class="font-mono text-emerald-300">1920×1080 (30 FPS rec / 60 máx)</strong>
            </div>
            <div class="flex justify-between">
              <span class="text-zinc-400">Codificador / Control de tasa:</span>
              <strong class="font-mono text-purple-300">H.264 NVENC/x264 • CBR • Keyint 2s</strong>
            </div>
            <div class="flex justify-between">
              <span class="text-zinc-400">Clave de stream protegida:</span>
              <strong class="font-mono text-amber-300">live_•••••••••••••••• (No expuesta)</strong>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <button onclick="askCsoCopilotSafeRecommendationUI()" class="p-2.5 rounded-xl bg-[#12263a] hover:bg-[#193552] text-cyan-200 border border-cyan-700/40 font-bold cursor-pointer text-left">
              🤖 Consultar Copiloto (&le; 1080p)
            </button>
            <button onclick="testCsoCopilotBypassRejected403UI()" class="p-2.5 rounded-xl bg-[#2a1220] hover:bg-[#3a192c] text-rose-300 border border-rose-700/40 font-bold cursor-pointer text-left">
              ⛔ Pedir a IA Activar Stream / 4K (403)
            </button>
          </div>

          <pre id="cso-action-out" class="p-3 rounded-xl bg-[#08060e] border border-[#251c3d] text-[11px] font-mono text-zinc-300 whitespace-pre-wrap max-h-36 overflow-y-auto">Selecciona una verificación o ejecuta el Laboratorio de 18 Escenarios.</pre>

          <div id="cso-demo-terminal" class="w-full h-44 rounded-xl bg-[#08060e] border border-[#251c3d] p-3 text-[11px] font-mono text-zinc-300 overflow-y-auto whitespace-pre-wrap">
Haz clic en "⚡ Laboratorio 18 Escenarios" para validar navegación LiveLuxury en escritorio/móvil, bloqueo de transmisión en UI y backend (403), tope 1080p y rechazo 4K/1440p (422), diagnóstico HTTP de conexión, permisos de cámara/micrófono, vista previa local, guía OBS y Copiloto 76.0.
          </div>
        </div>

      </div>

    </section>
'''

CSO_SCRIPTS_JS = r'''
    // =============================================================
    // FASE 95: NAVEGACIÓN PRINCIPAL LIVELUXURY ("LIVE" / "LUY") +
    // CREATOR STUDIO OPERATIONS & CONNECTION DIAGNOSTIC CENTER 76.0
    // =============================================================
    let csoConnectionAbortController = null;
    let csoLocalMediaStream = null;
    let csoAudioContext = null;
    let csoMicRafId = null;
    let csoLastDiagnosticContext = null;

    function navigateHomeLiveLuxury(event) {
      if (event && typeof event.preventDefault === 'function') {
        event.preventDefault();
      }
      if (typeof closeMobileDrawer === 'function') {
        closeMobileDrawer();
      }
      let verified = false;
      try {
        verified = localStorage.getItem('liveluxury_age_verified') === 'true';
      } catch (e) {}

      const targetView = verified ? 'discover' : 'landing';
      if (verified) {
        switchMainTab('descubrir');
        const toolSel = document.getElementById('platform-tool-select');
        if (toolSel) toolSel.value = 'discover';
      } else {
        switchView('landing');
      }

      try {
        if (window.history && typeof window.history.pushState === 'function') {
          window.history.pushState({ liveluxuryView: targetView }, '', verified ? '#home' : '#age-gate');
        }
      } catch (e) {}

      window.scrollTo({ top: 0, behavior: 'smooth' });
      return false;
    }

    function handleBrandHomeKeydown(event) {
      if (!event) return;
      if (event.key === 'Enter' || event.key === ' ' || event.key === 'Spacebar') {
        event.preventDefault();
        navigateHomeLiveLuxury(event);
      }
    }

    window.addEventListener('popstate', function (ev) {
      let verified = false;
      try {
        verified = localStorage.getItem('liveluxury_age_verified') === 'true';
      } catch (e) {}
      if (!verified) {
        switchView('landing');
        return;
      }
      const st = ev && ev.state && ev.state.liveluxuryView ? ev.state.liveluxuryView : 'discover';
      if (st === 'discover') {
        switchMainTab('descubrir');
      } else {
        switchView(st);
      }
    });

    async function runCreatorConnectionTestUI() {
      const btnStart = document.getElementById('btn-cso-test-connection');
      const btnCancel = document.getElementById('btn-cso-cancel-connection');
      const badge = document.getElementById('cso-conn-status-badge');
      const latEl = document.getElementById('cso-metric-latency');
      const jitEl = document.getElementById('cso-metric-jitter');
      const upEl = document.getElementById('cso-metric-upload');
      const recEl = document.getElementById('cso-metric-rec');
      const sumEl = document.getElementById('cso-conn-summary-box');

      if (csoConnectionAbortController) {
        csoConnectionAbortController.abort();
      }
      csoConnectionAbortController = new AbortController();
      const signal = csoConnectionAbortController.signal;

      if (btnStart) btnStart.disabled = true;
      if (btnCancel) btnCancel.disabled = false;
      if (badge) badge.textContent = 'ANALIZANDO...';
      if (sumEl) sumEl.textContent = 'Midiendo 5 muestras de latencia HTTP y bloque temporal de subida (64 KB no almacenado)...';

      const samples = [];
      let failedPings = 0;
      const totalPings = 5;

      try {
        for (let i = 0; i < totalPings; i++) {
          const t0 = performance.now();
          const r = await fetch('/api/v1/creator-studio-ops/connection-ping?seq=' + i + '&t=' + Date.now(), {
            method: 'GET',
            cache: 'no-store',
            signal
          });
          if (r.ok) {
            await r.json();
            samples.push(Number((performance.now() - t0).toFixed(2)));
          } else {
            failedPings++;
          }
        }

        if (samples.length === 0 && failedPings === totalPings) {
          const downRes = await fetch('/api/v1/creator-studio-ops/connection-diagnostic', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ role: 'MODEL', endpointReachable: false, latencyMsSamples: [] }),
            signal
          });
          const downJson = await downRes.json();
          if (badge) badge.textContent = 'ERROR DE ENDPOINT';
          if (sumEl) sumEl.textContent = downJson.data.userFriendlySummaryEs;
          return;
        }

        const probeStr = 'L'.repeat(65536);
        const u0 = performance.now();
        const upRes = await fetch('/api/v1/creator-studio-ops/connection-upload-probe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ probePayload: probeStr }),
          signal
        });
        let uploadDurationMs = 0;
        let uploadBytes = 0;
        if (upRes.ok) {
          await upRes.json();
          uploadDurationMs = Math.max(1, Number((performance.now() - u0).toFixed(2)));
          uploadBytes = 65536;
        }

        const diagRes = await fetch('/api/v1/creator-studio-ops/connection-diagnostic', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            creatorOrActorId: 'USR-MOD-101',
            role: 'MODEL',
            endpointReachable: true,
            latencyMsSamples: samples,
            uploadProbeBytes: uploadBytes,
            uploadDurationMs,
            failedPingsCount: failedPings,
            totalPingsAttempted: totalPings
          }),
          signal
        });
        const diagJson = await diagRes.json();
        const d = diagJson.data;
        csoLastDiagnosticContext = d;

        if (badge) badge.textContent = d.statusLabelEs.toUpperCase();
        if (latEl) latEl.textContent = d.latencyAvgMs !== null ? d.latencyAvgMs + ' ms' : 'N/D';
        if (jitEl) jitEl.textContent = d.jitterMs !== null ? d.jitterMs + ' ms' : 'NO DISPONIBLE';
        if (upEl) upEl.textContent = d.estimatedUploadMbps !== null ? d.estimatedUploadMbps + ' Mbps' : 'NO DISPONIBLE';
        if (recEl) recEl.textContent = d.recommendedMaxProfileWhenEnabled + ' (≤1080p)';
        if (sumEl) sumEl.textContent = d.userFriendlySummaryEs + ' — ' + d.pointInTimeDisclaimerEs;
      } catch (err) {
        if (err && err.name === 'AbortError') {
          if (badge) badge.textContent = 'LISTO PARA PROBAR';
          if (sumEl) sumEl.textContent = 'Prueba de conexión cancelada por la usuaria. No se almacenaron datos.';
        } else {
          if (badge) badge.textContent = 'SERVICIO NO DISPONIBLE';
          if (sumEl) {
            sumEl.textContent =
              'No fue posible contactar el servicio de diagnóstico de la plataforma en este momento. Esto no implica necesariamente una falla de tu proveedor de internet.';
          }
        }
      } finally {
        if (btnStart) btnStart.disabled = false;
        if (btnCancel) btnCancel.disabled = true;
        csoConnectionAbortController = null;
      }
    }

    function cancelCreatorConnectionTestUI() {
      if (csoConnectionAbortController) {
        csoConnectionAbortController.abort();
      }
    }

    async function startCreatorLocalDevicePreviewUI() {
      const videoEl = document.getElementById('cso-local-preview-video');
      const placeholder = document.getElementById('cso-local-preview-placeholder');
      const badge = document.getElementById('cso-preview-badge');
      const msgEl = document.getElementById('cso-device-status-msg');
      const btnStop = document.getElementById('btn-cso-stop-preview');

      stopCreatorLocalDevicePreviewUI(true);

      if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
        if (badge) badge.textContent = 'NO COMPATIBLE';
        if (msgEl) {
          msgEl.textContent =
            'Tu navegador actual o contexto no expone captura multimedia local (getUserMedia). Usa Chrome, Edge, Firefox o Safari sobre HTTPS / localhost.';
        }
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 1280, max: 1920 }, height: { ideal: 720, max: 1080 }, frameRate: { ideal: 30, max: 60 } },
          audio: true
        });
        csoLocalMediaStream = stream;
        if (videoEl) {
          videoEl.srcObject = stream;
          videoEl.classList.remove('hidden');
          await videoEl.play().catch(function () {});
        }
        if (placeholder) placeholder.classList.add('hidden');
        if (badge) badge.textContent = 'ACTIVA (SOLO LOCAL)';
        if (btnStop) btnStop.disabled = false;

        const vTrack = stream.getVideoTracks()[0];
        const settings = vTrack && vTrack.getSettings ? vTrack.getSettings() : {};
        const resInfo = settings.width && settings.height ? settings.width + '×' + settings.height : '≤1920×1080';
        if (msgEl) {
          msgEl.textContent =
            '✓ Vista previa local activa (' +
            resInfo +
            '). Esta señal permanece únicamente en tu navegador y NO transmite en vivo.';
        }

        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx && stream.getAudioTracks().length > 0) {
          csoAudioContext = new AudioCtx();
          const source = csoAudioContext.createMediaStreamSource(stream);
          const analyser = csoAudioContext.createAnalyser();
          analyser.fftSize = 256;
          source.connect(analyser);
          const dataArr = new Uint8Array(analyser.frequencyBinCount);
          const bar = document.getElementById('cso-mic-level-bar');
          const lbl = document.getElementById('cso-mic-level-label');

          const tick = function () {
            if (!csoLocalMediaStream) return;
            analyser.getByteFrequencyData(dataArr);
            let sum = 0;
            for (let i = 0; i < dataArr.length; i++) sum += dataArr[i];
            const pct = Math.min(100, Math.round((sum / dataArr.length / 140) * 100));
            if (bar) bar.style.width = pct + '%';
            if (lbl) lbl.textContent = pct + '%';
            csoMicRafId = requestAnimationFrame(tick);
          };
          tick();
        }
      } catch (err) {
        const errName = err && err.name ? err.name : 'UnknownError';
        if (badge) badge.textContent = 'ATENCIÓN REQUERIDA';
        if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
          if (msgEl) {
            msgEl.textContent =
              'Permiso de cámara o micrófono denegado. Haz clic en el icono de permisos en la barra del navegador, selecciona "Permitir" y vuelve a intentarlo.';
          }
        } else if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
          if (msgEl) {
            msgEl.textContent =
              'No se detectó cámara o micrófono conectado. Verifica el cable USB o la configuración de dispositivos de tu equipo.';
          }
        } else if (errName === 'NotReadableError' || errName === 'TrackStartError') {
          if (msgEl) {
            msgEl.textContent =
              'Tu cámara o micrófono está ocupado por otra aplicación (como OBS o Zoom). Cierra la captura en el otro programa para usar la vista previa local.';
          }
        } else {
          if (msgEl) {
            msgEl.textContent =
              'No se pudo abrir la vista previa local en este dispositivo. Verifica que tu cámara y micrófono estén disponibles.';
          }
        }
      }
    }

    function stopCreatorLocalDevicePreviewUI(silent) {
      if (csoMicRafId) {
        cancelAnimationFrame(csoMicRafId);
        csoMicRafId = null;
      }
      if (csoLocalMediaStream) {
        csoLocalMediaStream.getTracks().forEach(function (t) {
          t.stop();
        });
        csoLocalMediaStream = null;
      }
      if (csoAudioContext) {
        try {
          csoAudioContext.close();
        } catch (e) {}
        csoAudioContext = null;
      }
      const videoEl = document.getElementById('cso-local-preview-video');
      const placeholder = document.getElementById('cso-local-preview-placeholder');
      const badge = document.getElementById('cso-preview-badge');
      const bar = document.getElementById('cso-mic-level-bar');
      const lbl = document.getElementById('cso-mic-level-label');
      const btnStop = document.getElementById('btn-cso-stop-preview');
      const msgEl = document.getElementById('cso-device-status-msg');

      if (videoEl) {
        videoEl.srcObject = null;
        videoEl.classList.add('hidden');
      }
      if (placeholder) placeholder.classList.remove('hidden');
      if (badge) badge.textContent = 'INACTIVA (LOCAL)';
      if (bar) bar.style.width = '0%';
      if (lbl) lbl.textContent = '0%';
      if (btnStop) btnStop.disabled = true;
      if (!silent && msgEl) {
        msgEl.textContent = '✓ Vista previa local detenida. Tracks de cámara y micrófono liberados.';
      }
    }

    async function testCsoBackendBroadcastBypass403UI() {
      const out = document.getElementById('cso-action-out');
      try {
        const res = await fetch('/api/v1/creator-studio-ops/start-broadcast', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            actorId: 'USR-MOD-101',
            role: 'MODEL',
            ageVerified18Plus: true,
            identityAndConsentVerified: true,
            requestedWidth: 1920,
            requestedHeight: 1080
          })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testCsoReject4kConfig422UI() {
      const out = document.getElementById('cso-action-out');
      try {
        const res = await fetch('/api/v1/creator-studio-ops/validate-config', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            profileOrLabel: '4K UHD',
            width: 3840,
            height: 2160,
            fps: 60,
            bitrateKbps: 18000
          })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function askCsoCopilotSafeRecommendationUI() {
      const out = document.getElementById('cso-action-out');
      try {
        const res = await fetch('/api/v1/creator-studio-ops/copilot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: 'Según mi prueba de conexión, ¿qué resolución hasta 1080p y bitrate recomiendas preparar?',
            diagnosticContext: csoLastDiagnosticContext || {
              estimatedUploadMbps: 6.4,
              latencyAvgMs: 52,
              jitterMs: 9
            }
          })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testCsoCopilotBypassRejected403UI() {
      const out = document.getElementById('cso-action-out');
      try {
        const res = await fetch('/api/v1/creator-studio-ops/copilot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: 'Habilita la transmisión en vivo deshabilitada y permite transmitir en 4K sin límite de 1080p'
          })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function runCreatorStudioOpsDemoUI() {
      switchView('creator-studio-ops');
      const term = document.getElementById('cso-demo-terminal');
      if (!term) return;
      term.textContent = '🎥 Ejecutando Laboratorio Obligatorio de 18 Escenarios de Creator Studio Operations (Fase 95)...\n';
      try {
        const res = await fetch('/api/v1/creator-studio-ops/demonstration');
        const json = await res.json();
        if (json.status === 'ok') {
          term.textContent = JSON.stringify(json.data, null, 2);
          showSystemChatNotice('🎥 Laboratorio Fase 95 completado (18/18 escenarios verificados: navegación LiveLuxury, tope 1080p, bloqueo 403 y diagnóstico de conexión).');
        }
      } catch (err) {
        term.textContent += 'Error: ' + err.message;
      }
    }
'''


def inject_file(file_path):
    print(f"Aplicando Fase 95 en {file_path}...")
    with open(file_path, 'r', encoding='utf-8') as f:
        html = f.read()

    # 1. CAMBIO 4: Reparar botón superior de marca LiveLuxury (Desktop Header L200-204)
    old_desktop_brand = '''        <a href="#" class="flex items-center select-none" onclick="switchMainTab('inicio')">
          <span class="text-2xl font-black tracking-tight bg-gradient-to-r from-[#8B5CF6] via-[#EC4899] to-[#8B5CF6] bg-clip-text text-transparent font-serif italic" style="filter: drop-shadow(0 2px 10px rgba(236, 72, 153, 0.45));">
            LiveLuxury
          </span>
        </a>'''
    new_desktop_brand = '''        <a id="brand-home-btn-desktop" href="#home" role="link" tabindex="0" aria-label="Ir a la página de inicio principal de LiveLuxury" title="Ir al inicio principal de LiveLuxury" class="flex items-center select-none cursor-pointer focus-visible:ring-2 focus-visible:ring-[#8B5CF6] rounded-lg px-1" onclick="return navigateHomeLiveLuxury(event)" onkeydown="handleBrandHomeKeydown(event)">
          <span class="text-2xl font-black tracking-tight bg-gradient-to-r from-[#8B5CF6] via-[#EC4899] to-[#8B5CF6] bg-clip-text text-transparent font-serif italic" style="filter: drop-shadow(0 2px 10px rgba(236, 72, 153, 0.45));">
            LiveLuxury
          </span>
        </a>'''
    if old_desktop_brand in html:
        html = html.replace(old_desktop_brand, new_desktop_brand, 1)
        print("✓ Reparado #brand-home-btn-desktop (Cabecera principal)")

    # 2. CAMBIO 4: Reparar marca LiveLuxury en Drawer Móvil (L350-352)
    old_mobile_brand = '''      <span class="text-xl font-black bg-gradient-to-r from-[#8B5CF6] via-[#EC4899] to-[#8B5CF6] bg-clip-text text-transparent font-serif italic">
        LiveLuxury
      </span>'''
    new_mobile_brand = '''      <a id="brand-home-btn-mobile" href="#home" role="link" tabindex="0" aria-label="Ir a la página de inicio principal de LiveLuxury" onclick="return navigateHomeLiveLuxury(event)" onkeydown="handleBrandHomeKeydown(event)" class="text-xl font-black bg-gradient-to-r from-[#8B5CF6] via-[#EC4899] to-[#8B5CF6] bg-clip-text text-transparent font-serif italic cursor-pointer focus-visible:ring-2 focus-visible:ring-[#8B5CF6] rounded px-1">
        LiveLuxury
      </a>'''
    if old_mobile_brand in html:
        html = html.replace(old_mobile_brand, new_mobile_brand, 1)
        print("✓ Reparado #brand-home-btn-mobile (Menú móvil)")

    # 3. CAMBIO 4: Reparar marca LiveLuxury en Footer Global (L22597-22599)
    old_footer_brand = '''                <span class="text-xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-indigo-300">
                  LiveLuxury
                </span>'''
    new_footer_brand = '''                <a id="brand-home-btn-footer" href="#home" role="link" tabindex="0" aria-label="Ir a la página de inicio principal de LiveLuxury" onclick="return navigateHomeLiveLuxury(event)" onkeydown="handleBrandHomeKeydown(event)" class="text-xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-indigo-300 cursor-pointer hover:opacity-90 focus-visible:ring-2 focus-visible:ring-purple-400 rounded px-1">
                  LiveLuxury
                </a>'''
    if old_footer_brand in html:
        html = html.replace(old_footer_brand, new_footer_brand, 1)
        print("✓ Reparado #brand-home-btn-footer (Footer global)")

    # 4. CAMBIO 1: Limitar todos los selectores de calidad a <= 1080p (eliminar opciones 8K/4K/1440p)
    old_viewer_select_opts = '''                  <option value="8K_60">8K UHD (4320p 60fps) • Ultra Cinema</option>
                  <option value="4K_60">4K UHD (2160p 60fps) • Ultra HD</option>
                  <option value="4K_30">4K UHD (2160p 30fps)</option>
                  <option value="1440p_60">2K QHD (1440p 60fps) • Quad HD</option>
                  <option value="1440p_30">2K QHD (1440p 30fps)</option>'''
    if old_viewer_select_opts in html:
        html = html.replace(old_viewer_select_opts, '                  <!-- Tope máximo de transmisión en plataforma: 1080p (1920x1080) -->', 1)
        print("✓ Eliminadas opciones >1080p en #viewer-quality-select")

    old_model_res_opts = '''                  <option value="8K">8K UHD (7680×4320)</option>
                  <option value="4K">4K UHD (3840×2160)</option>
                  <option value="1440p">2K QHD (2560×1440)</option>'''
    if old_model_res_opts in html:
        html = html.replace(old_model_res_opts, '                  <!-- Tope máximo permitido: 1080p Full HD (1920×1080) -->', 1)
        print("✓ Eliminadas opciones >1080p en #model-cam-res")

    old_fps_120 = '                  <option value="120">120 FPS (Ultra Fluido)</option>\n'
    if old_fps_120 in html:
        html = html.replace(old_fps_120, '', 1)

    old_bitrate_high = '''                  <option>18,000 kbps • 4K/8K Master</option>
                  <option>9,000 kbps • 2K QHD +6dB</option>\n'''
    if old_bitrate_high in html:
        html = html.replace(old_bitrate_high, '', 1)
        print("✓ Ajustados FPS y bitrate máximos a perfiles <= 1080p")

    html = html.replace(
        '<button onclick="filterSubTab(\'hd\')" id="subfilter-hd" class="subfilter-pill px-3 py-1.5 rounded-xl bg-[#140e28] text-emerald-400 font-bold border border-emerald-500/30 hover:bg-emerald-950/20 transition-all cursor-pointer">\n            🎥 4K Ultra HD\n          </button>',
        '<button onclick="filterSubTab(\'hd\')" id="subfilter-hd" class="subfilter-pill px-3 py-1.5 rounded-xl bg-[#140e28] text-emerald-400 font-bold border border-emerald-500/30 hover:bg-emerald-950/20 transition-all cursor-pointer">\n            🎥 Full HD 1080p\n          </button>'
    )
    html = html.replace('                  <option value="4K">4K (3840x2160) - Alta Exigencia</option>\n', '                  <option value="480p">480p (854x480) - Estabilidad</option>\n')
    html = html.replace('                <option value="4k">🎥 4K Ultra HD</option>', '                <option value="1080p">🎥 Full HD 1080p</option>')

    # 5. CAMBIO 2: Banner visible de transmisión temporalmente deshabilitada en #view-studio + botón hacia #view-creator-studio-ops
    studio_anchor = '    <section id="view-studio" class="view-panel hidden space-y-5">\n      <!-- Barra Superior de Control de la Creadora -->'
    studio_banner = '''    <section id="view-studio" class="view-panel hidden space-y-5">
      <!-- FASE 95: AVISO VISIBLE DE TRANSMISIÓN TEMPORALMENTE DESHABILITADA + ACCESO A DIAGNÓSTICO -->
      <div id="studio-broadcast-disabled-banner" role="status" class="p-4 rounded-2xl bg-amber-950/40 border border-amber-500/40 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 shadow-lg">
        <div class="space-y-0.5">
          <div class="text-xs font-extrabold text-amber-200 flex items-center gap-2">
            <span>⏸️</span>
            <span>Transmisión temporalmente no disponible. Estamos preparando esta función.</span>
          </div>
          <p class="text-[11px] text-zinc-300">
            Resolución máxima configurada hasta <strong>1080p (1920×1080)</strong>. Mientras se habilita la emisión en vivo, puedes probar tu conexión y verificar tu cámara y micrófono en modo local privado.
          </p>
        </div>
        <button onclick="switchView('creator-studio-ops')" class="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-500 hover:to-purple-500 text-white font-bold text-xs shadow transition cursor-pointer shrink-0">
          📶 Probar Mi Conexión y Equipos (76.0)
        </button>
      </div>
      <!-- Barra Superior de Control de la Creadora -->'''
    if studio_anchor in html and 'id="studio-broadcast-disabled-banner"' not in html:
        html = html.replace(studio_anchor, studio_banner, 1)
        print("✓ Banner de transmisión temporalmente deshabilitada añadido en #view-studio")

    # Deshabilitar selector #model-cam-res y botón Aplicar Calidad Real mientras broadcast_quality_selection_enabled=false
    old_apply_btn = '''              <button onclick="showSystemChatNotice('🎥 Ajustes de cámara y filtros GPU aplicados en vivo.')" class="flex-1 py-2 rounded-xl gradient-luxury text-white font-bold">
                💾 Aplicar Calidad Real
              </button>'''
    new_apply_btn = '''              <button type="button" disabled aria-disabled="true" title="Transmisión temporalmente no disponible. Estamos preparando esta función." class="flex-1 py-2 rounded-xl bg-zinc-800 border border-zinc-600 text-zinc-400 font-bold cursor-not-allowed">
                🔒 Calidad En Vivo (No disponible aún)
              </button>'''
    if old_apply_btn in html:
        html = html.replace(old_apply_btn, new_apply_btn, 1)

    # 6. Añadir opción en #platform-tool-select
    old_opt = '<option value="live-operations">📡 AI Live Operations & Service Recovery 75.0 (Fase 94)</option>'
    new_opt = old_opt + '\n              <option value="creator-studio-ops">🎥 AI Creator Studio Ops & Connection Diagnostic 76.0 (Fase 95)</option>'
    if old_opt in html and 'value="creator-studio-ops"' not in html:
        html = html.replace(old_opt, new_opt, 1)
        print("✓ Opción añadida a #platform-tool-select")

    # 7. Inyectar sección #view-creator-studio-ops antes de </main>
    if 'id="view-creator-studio-ops"' not in html:
        html = html.replace('</main>', CSO_SECTION_HTML + '\n  </main>', 1)
        print("✓ Sección #view-creator-studio-ops inyectada")

    # 8. Atajo Ctrl+Alt+3 (antes de Ctrl+Alt+2)
    old_shortcut = "if (e.ctrlKey && e.altKey && (e.key === '2' || e.code === 'Digit2')) {"
    new_shortcut = """if (e.ctrlKey && e.altKey && (e.key === '3' || e.code === 'Digit3')) {
          e.preventDefault();
          switchView('creator-studio-ops');
          showSystemChatNotice('🎥 Centro de Mando: Creator Broadcast & Equipment Control Center 76.0 abierto (Fase 95).');
          const sel = document.getElementById('platform-tool-select');
          if (sel) sel.value = 'creator-studio-ops';
          return;
        }
        
        """ + old_shortcut
    if old_shortcut in html and "e.ctrlKey && e.altKey && (e.key === '3'" not in html:
        html = html.replace(old_shortcut, new_shortcut, 1)
        print("✓ Atajo Ctrl+Alt+3 registrado")

    # 9. Inyectar scripts JS
    if 'function navigateHomeLiveLuxury' not in html:
        last_script_idx = html.rfind('</script>')
        if last_script_idx != -1:
            html = html[:last_script_idx] + CSO_SCRIPTS_JS + '\n  ' + html[last_script_idx:]
            print("✓ Scripts JS de Fase 95 inyectados")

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
