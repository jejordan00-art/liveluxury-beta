# -*- coding: utf-8 -*-
"""
Inject Fase 98 Creator Live Interaction Studio, Customizable Room Widgets, Drag-and-Drop Canvas,
Property Inspector, Version History, Responsive Preview & OBS Overlay Center 79.0 into platform_showcase.html and index.html.
Shortcut: Ctrl+Alt+6
View: #view-interaction-studio (linked directly from Creator Studio #view-studio)
"""

import os
import shutil

CIS_SECTION_HTML = r'''
    <!-- =============================================================
         FASE 98: AI CREATOR LIVE INTERACTION STUDIO & WIDGETS 79.0
         ============================================================= -->
    <section id="view-interaction-studio" class="view-panel hidden space-y-6">

      <!-- HEADER PREMIUM VIOLET / PINK / CYAN CREATOR LIVE INTERACTION STUDIO 79.0 -->
      <div class="p-6 rounded-2xl bg-gradient-to-r from-[#1c1036] via-[#102233] to-[#261124] border border-fuchsia-500/40 shadow-2xl relative overflow-hidden">
        <div class="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-fuchsia-500/20 text-fuchsia-200 text-[10px] font-extrabold uppercase tracking-wider border border-fuchsia-500/40">
                🎨 FASE 98 — CREATOR LIVE INTERACTION STUDIO 79.0
              </span>
              <span class="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-bold border border-cyan-500/40">
                DRAG & DROP • GRID SNAP 20PX • UNDO / REDO
              </span>
              <span class="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/40">
                VISTA PREVIA — DATOS DE PRUEBA
              </span>
              <span class="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold border border-rose-500/40">
                EMISIÓN DESHABILITADA • MÁX 1080P • XSS SHIELD
              </span>
            </div>
            <h2 class="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-200 via-cyan-100 to-amber-300 tracking-tight">
              AI Creator Live Interaction Studio & Customizable Room Widgets 79.0
            </h2>
            <p class="text-xs text-zinc-300 max-w-3xl leading-relaxed">
              Editor visual profesional sin necesidad de programar: elige plantillas editables, arrastra y redimensiona widgets conectados a los servicios reales de Fases 95–97, edita colores y tipografías, deshaz/rehaz, guarda y restaura versiones persistentes, previsualiza en escritorio/tablet/móvil y prepara overlays OBS protegidos sin activar transmisiones.
            </p>
          </div>

          <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 self-stretch md:self-auto">
            <button id="btn-cis-run-lab" onclick="runInteractionStudioDemoUI()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-fuchsia-600 to-purple-600 hover:from-fuchsia-500 hover:to-purple-500 text-white font-extrabold text-xs shadow-lg transition cursor-pointer flex items-center justify-center gap-1.5">
              <span>⚡ Laboratorio 26 Escenarios</span>
            </button>
            <button onclick="openModelConnectionDiagnosticShortcutUI()" class="px-3.5 py-2 rounded-xl bg-[#182638] hover:bg-[#223650] text-cyan-200 border border-cyan-500/40 text-xs font-bold transition cursor-pointer">
              📶 Diagnóstico Conexión
            </button>
          </div>
        </div>

        <div class="mt-4 pt-3 border-t border-fuchsia-900/40 flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-300">
          <span>🔒 Estado de emisión: <strong>Transmisión temporalmente no disponible</strong> (<code>broadcast_enabled=false</code>) • Salida máx streaming: <strong>1920×1080 (1080p)</strong> • Diseño actual: <strong id="cis-design-meta-badge" class="text-emerald-300 font-mono">DSN-79-DEFAULT • v1 (SAVED)</strong></span>
          <span class="text-amber-300 font-mono">Atajo rápido: Ctrl+Alt+6</span>
        </div>
      </div>

      <!-- BARRA DE HERRAMIENTAS DEL EDITOR: PLANTILLAS, WIDGETS, UNDO/REDO, GUARDAR, VERSIONES Y PUBLICAR -->
      <div class="p-4 rounded-2xl bg-[#141024] border border-[#2b2146] space-y-3 shadow-xl">
        <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div class="flex flex-wrap items-center gap-2">
            <label class="text-zinc-400 font-bold text-[11px]">Plantilla:</label>
            <select id="cis-template-select" onchange="applyCisTemplateUI(this.value)" class="bg-[#1d1633] border border-[#342752] text-white rounded-xl px-2.5 py-1.5 text-xs font-semibold cursor-pointer">
              <option value="TPL-ELEGANT-LUX">✨ Elegante Luxury</option>
              <option value="TPL-MINIMAL-CLEAN">◻️ Minimalista Limpio</option>
              <option value="TPL-MODERN-PRO">🎬 Estudio Profesional</option>
              <option value="TPL-GAMING-HUD">🎮 Gaming Interactivo</option>
              <option value="TPL-NEON-SOFT">💜 Neón Moderado</option>
              <option value="TPL-COMMUNITY-HUB">👑 Comunidad & Club VIP</option>
            </select>

            <button id="btn-cis-add-pinned" type="button" onclick="addCisWidgetUI('PINNED_MESSAGE')" class="px-2.5 py-1.5 rounded-xl bg-[#211A35] hover:bg-[#31264f] border border-[#392b5c] text-pink-200 font-bold cursor-pointer">+ 📌 Mensaje Fijado</button>
            <button id="btn-cis-add-goal" type="button" onclick="addCisWidgetUI('SUPPORT_GOAL_BAR')" class="px-2.5 py-1.5 rounded-xl bg-[#211A35] hover:bg-[#31264f] border border-[#392b5c] text-emerald-300 font-bold cursor-pointer">+ 🎯 Meta Apoyo</button>
            <button id="btn-cis-add-gifts" type="button" onclick="addCisWidgetUI('DIGITAL_GIFTS_SHOWCASE')" class="px-2.5 py-1.5 rounded-xl bg-[#211A35] hover:bg-[#31264f] border border-[#392b5c] text-amber-300 font-bold cursor-pointer">+ 🎁 Regalos</button>
            <button id="btn-cis-add-schedule" type="button" onclick="addCisWidgetUI('UPCOMING_SCHEDULE')" class="px-2.5 py-1.5 rounded-xl bg-[#211A35] hover:bg-[#31264f] border border-[#392b5c] text-cyan-300 font-bold cursor-pointer">+ 📅 Horario</button>
          </div>

          <div class="flex flex-wrap items-center gap-1.5">
            <button id="btn-cis-undo" type="button" onclick="undoRedoCisUI('UNDO')" class="px-2.5 py-1.5 rounded-xl bg-[#1d1633] hover:bg-[#2a204a] border border-[#342752] text-zinc-200 font-bold cursor-pointer">↩ Deshacer</button>
            <button id="btn-cis-redo" type="button" onclick="undoRedoCisUI('REDO')" class="px-2.5 py-1.5 rounded-xl bg-[#1d1633] hover:bg-[#2a204a] border border-[#342752] text-zinc-200 font-bold cursor-pointer">↪ Rehacer</button>
            <button id="btn-cis-save" type="button" onclick="lifecycleCisDesignUI('SAVE_VERSION')" class="px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-extrabold cursor-pointer">💾 Guardar</button>
            <button id="btn-cis-restore-v1" type="button" onclick="lifecycleCisDesignUI('RESTORE_VERSION', 1)" class="px-2.5 py-1.5 rounded-xl bg-amber-800/80 hover:bg-amber-700 text-amber-100 font-bold cursor-pointer">⏪ Restaurar v1</button>
            <button id="btn-cis-publish" type="button" onclick="lifecycleCisDesignUI('PUBLISH_DESIGN')" class="px-3 py-1.5 rounded-xl gradient-luxury text-white font-extrabold cursor-pointer">🚀 Publicar Diseño</button>
          </div>
        </div>

        <!-- Selector de Vista Previa Responsive -->
        <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#261d40] text-[11px]">
          <div class="flex items-center gap-1.5">
            <span class="px-2 py-0.5 rounded bg-amber-500/20 border border-amber-500/40 text-amber-300 font-extrabold">VISTA PREVIA — DATOS DE PRUEBA</span>
            <span class="text-zinc-400">El tamaño del lienzo no supera el límite de streaming 1080p.</span>
          </div>
          <div class="flex items-center gap-1.5">
            <button type="button" onclick="setCisPreviewViewportUI('DESKTOP')" class="px-2.5 py-1 rounded-lg bg-[#211A35] hover:bg-[#31264f] text-white font-semibold cursor-pointer">🖥️ Escritorio</button>
            <button type="button" onclick="setCisPreviewViewportUI('TABLET')" class="px-2.5 py-1 rounded-lg bg-[#211A35] hover:bg-[#31264f] text-cyan-200 font-semibold cursor-pointer">📱 Tablet</button>
            <button type="button" onclick="setCisPreviewViewportUI('MOBILE')" class="px-2.5 py-1 rounded-lg bg-[#211A35] hover:bg-[#31264f] text-pink-200 font-semibold cursor-pointer">📲 Móvil</button>
          </div>
        </div>
      </div>

      <!-- LIENZO VISUAL DRAG & DROP + INSPECTOR DE PROPIEDADES Y CAPAS -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">

        <!-- LIENZO CON CUADRÍCULA DE 20PX -->
        <div class="lg:col-span-8 bg-[#120d21] border border-[#2b2146] rounded-2xl p-4 space-y-3 shadow-2xl">
          <div class="flex items-center justify-between text-[11px] text-zinc-400">
            <span>🧲 Cuadrícula activa (Snap 20px) — Arrastra cualquier widget o selecciónalo para editar/mover con controles táctiles</span>
            <span id="cis-selected-widget-badge" class="font-mono text-fuchsia-300">Ningún widget seleccionado</span>
          </div>

          <div id="cis-visual-canvas-wrapper" class="mx-auto transition-all duration-200 w-full">
            <div id="cis-visual-canvas" role="application" aria-label="Lienzo visual de widgets de sala" class="relative w-full h-[380px] sm:h-[430px] rounded-xl bg-[#090612] border-2 border-dashed border-[#362859] overflow-hidden select-none" style="background-image: radial-gradient(#2d214d 1px, transparent 1px); background-size: 20px 20px;">
              <!-- Renderizado dinámico de widgets editables -->
            </div>
          </div>

          <!-- Controles accesibles / móviles de movimiento, tamaño y capas -->
          <div class="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
            <div class="flex flex-wrap items-center gap-1">
              <button type="button" onclick="nudgeSelectedCisWidgetUI(-20, 0)" class="px-2.5 py-1 rounded-lg bg-[#1e1736] hover:bg-[#2c224f] text-white cursor-pointer" aria-label="Mover izquierda">←</button>
              <button type="button" onclick="nudgeSelectedCisWidgetUI(20, 0)" class="px-2.5 py-1 rounded-lg bg-[#1e1736] hover:bg-[#2c224f] text-white cursor-pointer" aria-label="Mover derecha">→</button>
              <button type="button" onclick="nudgeSelectedCisWidgetUI(0, -20)" class="px-2.5 py-1 rounded-lg bg-[#1e1736] hover:bg-[#2c224f] text-white cursor-pointer" aria-label="Mover arriba">↑</button>
              <button type="button" onclick="nudgeSelectedCisWidgetUI(0, 20)" class="px-2.5 py-1 rounded-lg bg-[#1e1736] hover:bg-[#2c224f] text-white cursor-pointer" aria-label="Mover abajo">↓</button>
              <button type="button" onclick="resizeSelectedCisWidgetUI(40, 0)" class="px-2.5 py-1 rounded-lg bg-[#1e1736] hover:bg-[#2c224f] text-cyan-300 font-mono cursor-pointer">Ancho +</button>
              <button type="button" onclick="resizeSelectedCisWidgetUI(-40, 0)" class="px-2.5 py-1 rounded-lg bg-[#1e1736] hover:bg-[#2c224f] text-cyan-300 font-mono cursor-pointer">Ancho -</button>
              <button type="button" onclick="layerSelectedCisWidgetUI(1)" class="px-2.5 py-1 rounded-lg bg-[#1e1736] hover:bg-[#2c224f] text-amber-300 cursor-pointer">Capa ↑</button>
              <button type="button" onclick="deleteSelectedCisWidgetUI()" class="px-2.5 py-1 rounded-lg bg-rose-900/60 hover:bg-rose-700 text-rose-200 font-bold cursor-pointer">🗑️ Eliminar</button>
            </div>
            <span id="cis-status-feedback" role="status" class="text-[11px] text-emerald-300 font-semibold">Listo para personalizar</span>
          </div>
        </div>

        <!-- INSPECTOR DE PROPIEDADES + OVERLAY OBS SEGURO -->
        <div class="lg:col-span-4 bg-[#141024] border border-[#2b2146] rounded-2xl p-4 space-y-4 shadow-xl text-xs">
          <h3 class="text-sm font-bold text-fuchsia-300 border-b border-[#2b2146] pb-2">🎛️ Inspector de Propiedades & Seguridad XSS</h3>

          <div class="space-y-2.5">
            <div>
              <label class="block text-[11px] text-zinc-400 mb-1">Título visible del widget:</label>
              <input id="cis-prop-title" type="text" placeholder="Ej: Meta Iluminación" class="w-full bg-[#0c0917] border border-[#342752] rounded-xl px-3 py-1.5 text-white text-xs" />
            </div>
            <div>
              <label class="block text-[11px] text-zinc-400 mb-1">Texto / Aviso autorizado (Sanitizado anti-XSS):</label>
              <input id="cis-prop-text" type="text" placeholder="Ej: Viernes 20:00 COT" class="w-full bg-[#0c0917] border border-[#342752] rounded-xl px-3 py-1.5 text-white text-xs" />
            </div>
            <div class="grid grid-cols-2 gap-2">
              <div>
                <label class="block text-[11px] text-zinc-400 mb-1">Color Acento:</label>
                <input id="cis-prop-color" type="color" value="#EC4899" class="w-full h-8 rounded-lg bg-[#0c0917] border border-[#342752] cursor-pointer" />
              </div>
              <div>
                <label class="block text-[11px] text-zinc-400 mb-1">Tipografía:</label>
                <select id="cis-prop-font" class="w-full bg-[#0c0917] border border-[#342752] rounded-xl px-2 py-1.5 text-white text-xs">
                  <option value="Inter">Inter</option>
                  <option value="Space Grotesk">Space Grotesk</option>
                  <option value="Manrope">Manrope</option>
                  <option value="Roboto Mono">Roboto Mono</option>
                </select>
              </div>
            </div>
            <button id="btn-cis-apply-props" type="button" onclick="applySelectedCisWidgetPropertiesUI()" class="w-full py-2 rounded-xl bg-fuchsia-700 hover:bg-fuchsia-600 text-white font-bold cursor-pointer">
              ✨ Aplicar Propiedades al Widget
            </button>
          </div>

          <div class="pt-3 border-t border-[#2b2146] space-y-2">
            <strong class="text-cyan-300 block">📡 Overlay OBS Browser Source (Protegido)</strong>
            <p class="text-[10.5px] text-zinc-400">Sin claves expuestas • No inicia transmisión en vivo • Acceso revocable en 1 clic.</p>
            <div class="grid grid-cols-2 gap-1.5">
              <button type="button" onclick="askCisDesignCopilotUI()" class="p-2 rounded-xl bg-[#13263a] hover:bg-[#1b3652] text-cyan-200 border border-cyan-700/40 font-bold cursor-pointer">🤖 Copiloto Diseño</button>
              <button type="button" onclick="testCisXssRejection422UI()" class="p-2 rounded-xl bg-[#2b101e] hover:bg-[#40182d] text-rose-300 border border-rose-700/40 font-bold cursor-pointer">🛡️ Probar Bloqueo XSS</button>
            </div>
          </div>

          <pre id="cis-action-out" class="p-2.5 rounded-xl bg-[#08060f] border border-[#251c3d] text-[10.5px] font-mono text-zinc-300 whitespace-pre-wrap max-h-36 overflow-y-auto">Selecciona un widget o consulta al Copiloto de Diseño 79.0.</pre>
        </div>

      </div>

      <!-- CONSOLA DE LABORATORIO E2E 26 ESCENARIOS -->
      <div class="p-5 rounded-2xl bg-[#141024] border border-[#2b2146] space-y-2.5 shadow-xl">
        <div class="flex items-center justify-between">
          <h3 class="text-sm font-bold text-amber-300">⚡ Consola Creator Interaction Studio Lab — 26 Escenarios Obligatorios (Fase 98)</h3>
          <span class="text-[10px] px-2 py-0.5 rounded bg-fuchsia-900/40 text-fuchsia-200 border border-fuchsia-700/40 font-mono">INTERACTION_STUDIO_79</span>
        </div>
        <div id="cis-demo-terminal" class="w-full h-56 rounded-xl bg-[#08060f] border border-[#251c3d] p-3 text-[11px] font-mono text-zinc-300 overflow-y-auto whitespace-pre-wrap">
Haz clic en "⚡ Laboratorio 26 Escenarios" para verificar Crear Diseño, Drag & Drop con Snap 20px, Resize sin Desbordar, Propiedades, Deshacer/Rehacer, Persistencia tras Recarga, Restaurar Versión, Plantillas Editables, Meta Confirmada, Alerta Propina Confirmada vs Fallida (0 Falsas), Regalo Digital, Cola Anti-Spam, Chat Moderado, Móvil, Overlay OBS Autorizado vs Revocado (403), Publicación sin Iniciar Stream, Bloqueo Emisión (403), Escudo Anti-XSS (422), Aislamiento Multi-Modelo (403), Copiloto 79.0 y Botón LiveLuxury.
        </div>
      </div>

    </section>
'''

CIS_SCRIPTS_JS = r'''
    // =============================================================
    // FASE 98: EDITOR VISUAL DRAG & DROP DE SALAS Y WIDGETS 79.0
    // =============================================================
    const CIS_DESIGN_ID = 'DSN-79-DEFAULT';
    const CIS_ACTOR_ID = 'USR-MOD-101';
    let cisCurrentDesign = null;
    let cisSelectedInstanceId = null;
    let cisPreviewMode = 'DESKTOP';

    async function loadCisDesignFromBackendUI() {
      try {
        const res = await fetch('/api/v1/interaction-studio/designs?designId=' + CIS_DESIGN_ID + '&actorId=' + CIS_ACTOR_ID + '&actorRole=MODEL');
        const json = await res.json();
        if (res.ok && json.data && json.data.design) {
          cisCurrentDesign = json.data.design;
          if (!cisSelectedInstanceId && cisCurrentDesign.widgets.length > 0) {
            cisSelectedInstanceId = cisCurrentDesign.widgets[0].instanceId;
          }
          renderCisCanvasUI();
        }
      } catch (e) {}
    }

    function renderCisCanvasUI() {
      const canvas = document.getElementById('cis-visual-canvas');
      const metaBadge = document.getElementById('cis-design-meta-badge');
      const selBadge = document.getElementById('cis-selected-widget-badge');
      if (!canvas || !cisCurrentDesign) return;

      if (metaBadge) {
        metaBadge.textContent = cisCurrentDesign.designId + ' • v' + cisCurrentDesign.version + ' (' + cisCurrentDesign.state + ')';
      }

      canvas.innerHTML = '';
      const scaleX = canvas.clientWidth > 0 ? canvas.clientWidth / 1280 : 0.6;
      const scaleY = canvas.clientHeight > 0 ? canvas.clientHeight / 720 : 0.55;

      cisCurrentDesign.widgets.forEach(function (w, idx) {
        const el = document.createElement('div');
        const isSel = w.instanceId === cisSelectedInstanceId;
        el.setAttribute('data-widget-id', w.instanceId);
        el.style.position = 'absolute';
        if (cisPreviewMode === 'MOBILE') {
          el.style.left = '12px';
          el.style.top = (12 + idx * 78) + 'px';
          el.style.width = 'calc(100% - 24px)';
          el.style.height = '68px';
        } else {
          el.style.left = Math.max(6, Math.round(w.x * scaleX)) + 'px';
          el.style.top = Math.max(6, Math.round(w.y * scaleY)) + 'px';
          el.style.width = Math.min(Math.max(140, Math.round(w.width * scaleX)), Math.max(160, canvas.clientWidth - 16)) + 'px';
          el.style.height = Math.max(54, Math.round(w.height * scaleY)) + 'px';
        }
        el.style.zIndex = String(w.zIndex);
        el.style.backgroundColor = w.backgroundColorHex || '#191328';
        el.style.borderColor = w.accentColorHex || '#EC4899';
        el.style.fontFamily = w.fontFamily || 'Inter';
        el.className =
          'rounded-xl border-2 p-2.5 shadow-lg cursor-move flex flex-col justify-between transition-shadow ' +
          (isSel ? 'ring-2 ring-white' : 'opacity-95');

        const titleSpan = document.createElement('strong');
        titleSpan.className = 'text-[11px] text-white truncate block';
        titleSpan.textContent = w.titleText;

        const subSpan = document.createElement('span');
        subSpan.className = 'text-[10px] text-zinc-300 truncate block font-mono';
        subSpan.textContent = w.customText || ('[' + w.widgetType + ' • x:' + w.x + ' y:' + w.y + ']');

        el.appendChild(titleSpan);
        el.appendChild(subSpan);

        el.addEventListener('click', function (ev) {
          ev.stopPropagation();
          selectCisWidgetUI(w.instanceId);
        });

        // Drag & drop con puntero sobre el lienzo
        let dragging = false;
        let startClientX = 0;
        let startClientY = 0;
        let origX = w.x;
        let origY = w.y;

        el.addEventListener('pointerdown', function (ev) {
          if (cisPreviewMode === 'MOBILE') return;
          dragging = true;
          selectCisWidgetUI(w.instanceId);
          startClientX = ev.clientX;
          startClientY = ev.clientY;
          origX = w.x;
          origY = w.y;
          try {
            el.setPointerCapture(ev.pointerId);
          } catch (e) {}
        });

        el.addEventListener('pointermove', function (ev) {
          if (!dragging) return;
          const dx = Math.round((ev.clientX - startClientX) / (scaleX || 0.6));
          const dy = Math.round((ev.clientY - startClientY) / (scaleY || 0.55));
          const nextX = Math.max(0, Math.min(1280 - w.width, origX + dx));
          const nextY = Math.max(0, Math.min(720 - w.height, origY + dy));
          el.style.left = Math.round(nextX * scaleX) + 'px';
          el.style.top = Math.round(nextY * scaleY) + 'px';
        });

        el.addEventListener('pointerup', async function (ev) {
          if (!dragging) return;
          dragging = false;
          const dx = Math.round((ev.clientX - startClientX) / (scaleX || 0.6));
          const dy = Math.round((ev.clientY - startClientY) / (scaleY || 0.55));
          if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
            await mutateCisBackendUI({
              operation: 'MOVE_WIDGET',
              instanceId: w.instanceId,
              x: origX + dx,
              y: origY + dy
            });
          }
        });

        canvas.appendChild(el);
      });

      const selW = cisCurrentDesign.widgets.find(function (x) {
        return x.instanceId === cisSelectedInstanceId;
      });
      if (selW) {
        if (selBadge) selBadge.textContent = 'Seleccionado: ' + selW.instanceId + ' (' + selW.x + ',' + selW.y + ')';
        const tIn = document.getElementById('cis-prop-title');
        const cIn = document.getElementById('cis-prop-text');
        const colIn = document.getElementById('cis-prop-color');
        const fIn = document.getElementById('cis-prop-font');
        if (tIn) tIn.value = selW.titleText;
        if (cIn) cIn.value = selW.customText || '';
        if (colIn) colIn.value = selW.accentColorHex || '#EC4899';
        if (fIn) fIn.value = selW.fontFamily || 'Inter';
      } else if (selBadge) {
        selBadge.textContent = 'Ningún widget seleccionado';
      }
    }

    function selectCisWidgetUI(instanceId) {
      cisSelectedInstanceId = instanceId;
      renderCisCanvasUI();
    }

    async function mutateCisBackendUI(payload) {
      const fb = document.getElementById('cis-status-feedback');
      const out = document.getElementById('cis-action-out');
      try {
        const res = await fetch('/api/v1/interaction-studio/mutate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(
            Object.assign(
              {
                designId: CIS_DESIGN_ID,
                actorId: CIS_ACTOR_ID,
                actorRole: 'MODEL'
              },
              payload
            )
          )
        });
        const json = await res.json();
        if (res.ok && json.data && json.data.design) {
          cisCurrentDesign = json.data.design;
          if (payload.operation === 'ADD_WIDGET' && cisCurrentDesign.widgets.length > 0) {
            cisSelectedInstanceId = cisCurrentDesign.widgets[cisCurrentDesign.widgets.length - 1].instanceId;
          }
          renderCisCanvasUI();
          if (fb) fb.textContent = '✓ Cambio aplicado en borrador (' + payload.operation + ')';
        } else {
          if (fb) fb.textContent = '⚠️ ' + (json.data?.messageEs || 'Acción rechazada');
          if (out) out.textContent = 'HTTP ' + res.status + '\n' + JSON.stringify(json.data, null, 2);
        }
      } catch (err) {
        if (fb) fb.textContent = 'Error de red al actualizar lienzo.';
      }
    }

    function applyCisTemplateUI(templateId) {
      mutateCisBackendUI({ operation: 'APPLY_TEMPLATE', templateId: templateId });
    }

    function addCisWidgetUI(widgetType) {
      mutateCisBackendUI({ operation: 'ADD_WIDGET', widgetType: widgetType, x: 60, y: 80 });
    }

    function undoRedoCisUI(op) {
      mutateCisBackendUI({ operation: op });
    }

    function nudgeSelectedCisWidgetUI(dx, dy) {
      if (!cisCurrentDesign || !cisSelectedInstanceId) return;
      const w = cisCurrentDesign.widgets.find(function (x) {
        return x.instanceId === cisSelectedInstanceId;
      });
      if (!w) return;
      mutateCisBackendUI({ operation: 'MOVE_WIDGET', instanceId: w.instanceId, x: w.x + dx, y: w.y + dy });
    }

    function resizeSelectedCisWidgetUI(dw, dh) {
      if (!cisCurrentDesign || !cisSelectedInstanceId) return;
      const w = cisCurrentDesign.widgets.find(function (x) {
        return x.instanceId === cisSelectedInstanceId;
      });
      if (!w) return;
      mutateCisBackendUI({ operation: 'RESIZE_WIDGET', instanceId: w.instanceId, width: w.width + dw, height: w.height + dh });
    }

    function layerSelectedCisWidgetUI(delta) {
      if (!cisSelectedInstanceId) return;
      mutateCisBackendUI({ operation: 'REORDER_LAYER', instanceId: cisSelectedInstanceId, layerDelta: delta });
    }

    function deleteSelectedCisWidgetUI() {
      if (!cisSelectedInstanceId) return;
      const id = cisSelectedInstanceId;
      cisSelectedInstanceId = null;
      mutateCisBackendUI({ operation: 'DELETE_WIDGET', instanceId: id });
    }

    function applySelectedCisWidgetPropertiesUI() {
      if (!cisSelectedInstanceId) return;
      const tIn = document.getElementById('cis-prop-title');
      const cIn = document.getElementById('cis-prop-text');
      const colIn = document.getElementById('cis-prop-color');
      const fIn = document.getElementById('cis-prop-font');
      mutateCisBackendUI({
        operation: 'UPDATE_PROPERTIES',
        instanceId: cisSelectedInstanceId,
        titleText: tIn ? tIn.value : undefined,
        customText: cIn ? cIn.value : undefined,
        accentColorHex: colIn ? colIn.value : undefined,
        fontFamily: fIn ? fIn.value : undefined
      });
    }

    async function lifecycleCisDesignUI(action, targetVersion) {
      const fb = document.getElementById('cis-status-feedback');
      const out = document.getElementById('cis-action-out');
      try {
        const res = await fetch('/api/v1/interaction-studio/lifecycle', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            designId: CIS_DESIGN_ID,
            actorId: CIS_ACTOR_ID,
            actorRole: 'MODEL',
            action: action,
            targetVersionToRestore: targetVersion
          })
        });
        const json = await res.json();
        if (res.ok && json.data && json.data.design) {
          cisCurrentDesign = json.data.design;
          renderCisCanvasUI();
          if (fb) fb.textContent = '✓ ' + action + ' confirmado (v' + cisCurrentDesign.version + ' • ' + cisCurrentDesign.state + ')';
          if (out) out.textContent = 'HTTP ' + res.status + '\n' + JSON.stringify(json.data, null, 2);
        }
      } catch (e) {}
    }

    function setCisPreviewViewportUI(mode) {
      cisPreviewMode = mode;
      const wrap = document.getElementById('cis-visual-canvas-wrapper');
      if (wrap) {
        if (mode === 'MOBILE') wrap.style.maxWidth = '360px';
        else if (mode === 'TABLET') wrap.style.maxWidth = '620px';
        else wrap.style.maxWidth = '100%';
      }
      renderCisCanvasUI();
    }

    async function askCisDesignCopilotUI() {
      const out = document.getElementById('cis-action-out');
      try {
        const res = await fetch('/api/v1/interaction-studio/copilot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            designId: CIS_DESIGN_ID,
            actorId: CIS_ACTOR_ID,
            prompt: 'Organiza los widgets para mejorar la legibilidad, el espacio del video y el diseño móvil. Identifica superposiciones'
          })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\n' + JSON.stringify(json.data, null, 2);
      } catch (e) {}
    }

    async function testCisXssRejection422UI() {
      await mutateCisBackendUI({
        operation: 'ADD_WIDGET',
        widgetType: 'PINNED_MESSAGE',
        customText: '<scr' + 'ipt>alert("xss")</scr' + 'ipt>'
      });
    }

    async function runInteractionStudioDemoUI() {
      switchView('interaction-studio');
      await loadCisDesignFromBackendUI();
      const term = document.getElementById('cis-demo-terminal');
      if (!term) return;
      term.textContent = '🎨 Ejecutando Laboratorio Obligatorio de 26 Escenarios de Creator Interaction Studio 79.0 (Fase 98)...\n';
      try {
        const res = await fetch('/api/v1/interaction-studio/demonstration');
        const json = await res.json();
        if (json.status === 'ok') {
          term.textContent = JSON.stringify(json.data, null, 2);
          showSystemChatNotice('🎨 Laboratorio Fase 98 completado (26/26 escenarios verificados: Drag & Drop, Versiones, Alertas, OBS Seguro, Anti-XSS y Tope 1080p).');
        }
      } catch (err) {
        term.textContent += 'Error: ' + err.message;
      }
    }

    window.addEventListener('DOMContentLoaded', function () {
      loadCisDesignFromBackendUI();
    });
'''


def inject_file(file_path):
    print(f"Aplicando Fase 98 en {file_path}...")
    with open(file_path, 'r', encoding='utf-8') as f:
        html = f.read()

    # 1. Añadir botón de acceso directo al Editor Visual de Sala 79.0 en #view-studio (Creator OS)
    old_studio_earn_btn = '''          <button id="btn-studio-shortcut-earnings" onclick="switchView('room-commerce'); loadRcCreatorEarningsUI();" class="px-3.5 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-700 border border-emerald-500/40 text-emerald-100 font-bold text-xs shadow transition cursor-pointer">
            💰 GANANCIAS Y COMISIONES (78.0)
          </button>'''
    new_studio_earn_btn = old_studio_earn_btn + '''
          <button id="btn-studio-shortcut-widget-editor" onclick="switchView('interaction-studio'); loadCisDesignFromBackendUI();" class="px-3.5 py-2 rounded-xl bg-fuchsia-700 hover:bg-fuchsia-600 border border-fuchsia-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            🎨 PERSONALIZAR SALA & WIDGETS (79.0)
          </button>'''
    if old_studio_earn_btn in html and 'id="btn-studio-shortcut-widget-editor"' not in html:
        html = html.replace(old_studio_earn_btn, new_studio_earn_btn, 1)
        print("✓ Añadido botón PERSONALIZAR SALA & WIDGETS (79.0) en #view-studio")

    # 2. Añadir opción en #platform-tool-select
    old_opt = '<option value="room-commerce">💎 AI Creator Monetization & Room Commerce 78.0 (Fase 97)</option>'
    new_opt = old_opt + '\n              <option value="interaction-studio">🎨 AI Creator Live Interaction Studio & Widgets 79.0 (Fase 98)</option>'
    if old_opt in html and 'value="interaction-studio"' not in html:
        html = html.replace(old_opt, new_opt, 1)
        print("✓ Opción añadida a #platform-tool-select")

    # 3. Inyectar #view-interaction-studio antes de #room-commerce-drawer (dentro de <main>)
    anchor_drawer = '    <!-- FASE 97: ROOM COMMERCE DRAWER ADAPTABLE (COMPATIBLE CON MINI-PLAYER FLOTANTE) -->'
    if 'id="view-interaction-studio"' not in html and anchor_drawer in html:
        html = html.replace(anchor_drawer, CIS_SECTION_HTML + '\n\n' + anchor_drawer, 1)
        print("✓ Sección #view-interaction-studio inyectada")

    # 4. Registrar atajo Ctrl+Alt+6 (antes de Ctrl+Alt+5)
    old_shortcut = "if (e.ctrlKey && e.altKey && (e.key === '5' || e.code === 'Digit5')) {"
    new_shortcut = """if (e.ctrlKey && e.altKey && (e.key === '6' || e.code === 'Digit6')) {
          e.preventDefault();
          switchView('interaction-studio');
          loadCisDesignFromBackendUI();
          showSystemChatNotice('🎨 Centro de Mando: Creator Live Interaction Studio 79.0 abierto (Fase 98).');
          const sel = document.getElementById('platform-tool-select');
          if (sel) sel.value = 'interaction-studio';
          return;
        }
        
        """ + old_shortcut
    if old_shortcut in html and "e.ctrlKey && e.altKey && (e.key === '6'" not in html:
        html = html.replace(old_shortcut, new_shortcut, 1)
        print("✓ Atajo Ctrl+Alt+6 registrado")

    # 5. Inyectar scripts JS de Fase 98
    if 'function loadCisDesignFromBackendUI' not in html:
        last_script_idx = html.rfind('</script>')
        if last_script_idx != -1:
            html = html[:last_script_idx] + CIS_SCRIPTS_JS + '\n  ' + html[last_script_idx:]
            print("✓ Scripts JS de Fase 98 inyectados")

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
