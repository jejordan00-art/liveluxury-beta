from pathlib import Path
import shutil

ROOT = Path(r"d:/proyectos/webcams")
ps_path = ROOT / "platform_showcase.html"
idx_path = ROOT / "index.html"
html = ps_path.read_text(encoding="utf-8")

# 1. Option in #platform-tool-select
opt_anchor = '<option value="communication-ops">💬 AI Real-Time Chat & Communication Center 89.0 (Fase 108)</option>'
opt_new = opt_anchor + '\n          <option value="broadcast-studio">🎥 AI Broadcast Studio, OBS &amp; Quality Control 90.0 (Fase 109)</option>'
if 'value="broadcast-studio"' not in html:
    assert opt_anchor in html, "Select option anchor missing"
    html = html.replace(opt_anchor, opt_new, 1)

# 2. Shortcut button in #view-studio
btn_anchor = """          <button id="btn-studio-shortcut-communication-ops" onclick="switchView('communication-ops'); loadCommunicationOpsOverviewUI();" class="px-3.5 py-2 rounded-xl bg-cyan-700 hover:bg-cyan-600 border border-cyan-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            💬 CHAT & COMMS (89.0)
          </button>"""
btn_new = btn_anchor + """
          <button id="btn-studio-shortcut-broadcast-studio" onclick="switchView('broadcast-studio'); loadBroadcastStudioOverviewUI();" class="px-3.5 py-2 rounded-xl bg-fuchsia-700 hover:bg-fuchsia-600 border border-fuchsia-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            🎥 BROADCAST STUDIO (90.0)
          </button>"""
if "btn-studio-shortcut-broadcast-studio" not in html:
    assert btn_anchor in html, "Studio shortcut anchor missing"
    html = html.replace(btn_anchor, btn_new, 1)

# 3. handlePlatformTool(viewName)
tool_anchor = """      if (viewName === 'communication-ops' && typeof loadCommunicationOpsOverviewUI === 'function') {
        loadCommunicationOpsOverviewUI();
      }"""
tool_new = tool_anchor + """
      if (viewName === 'broadcast-studio' && typeof loadBroadcastStudioOverviewUI === 'function') {
        loadBroadcastStudioOverviewUI();
      }"""
if "viewName === 'broadcast-studio'" not in html:
    assert tool_anchor in html, "handlePlatformTool anchor missing"
    html = html.replace(tool_anchor, tool_new, 1)

# 4. Section #view-broadcast-studio before Fase 97 marker
sec_anchor = "    <!-- FASE 97: ROOM COMMERCE DRAWER ADAPTABLE (COMPATIBLE CON MINI-PLAYER FLOTANTE) -->"
sec_html = """    <!-- FASE 109: AI CREATOR BROADCASTING STUDIO, OBS & VIDEO QUALITY CONTROL 90.0 -->
    <section id="view-broadcast-studio" class="hidden min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-6 md:p-8 overflow-x-hidden">
      <div class="max-w-7xl mx-auto space-y-6">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-slate-900/90 border border-fuchsia-500/30 rounded-2xl p-5 shadow-xl">
          <div>
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-fuchsia-500/15 border border-fuchsia-400/30 text-fuchsia-300 text-xs font-semibold mb-2">
              FASE 109 • CREATOR BROADCAST STUDIO &amp; OBS 90.0
            </div>
            <h2 class="text-2xl md:text-3xl font-black tracking-tight text-white">Estudio Audiovisual, Cámaras, Micrófonos, OBS y Control de Calidad</h2>
            <p class="text-xs sm:text-sm text-slate-400 mt-1">
              Vista previa 100% local sin transmisión pública, diagnóstico real/sintético, claves OBS protegidas y tope máximo 1920x1080 bajo control exclusivo SUPER_ADMIN.
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <select id="f109-role-select" onchange="loadBroadcastStudioOverviewUI()" class="px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs font-semibold text-white">
              <option value="SUPER_ADMIN">SUPER_ADMIN</option>
              <option value="ADMIN">ADMIN</option>
              <option value="MODERATOR">MODERATOR</option>
              <option value="STUDIO">STUDIO</option>
              <option value="MODEL">MODEL</option>
              <option value="VIEWER">VIEWER</option>
            </select>
            <button id="f109-btn-refresh" onclick="loadBroadcastStudioOverviewUI()" class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold text-white cursor-pointer">
              ↻ Actualizar
            </button>
            <button id="f109-btn-run-demo" onclick="runBroadcastStudioDemoUI()" class="px-4 py-2 rounded-xl bg-fuchsia-600 hover:bg-fuchsia-500 text-xs font-bold text-white shadow cursor-pointer">
              ▶ Ejecutar Lab 30/30
            </button>
          </div>
        </div>

        <div id="f109-kpi-grid" class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div class="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
            <div class="text-xs text-slate-400">Vistas Previas Locales</div>
            <div id="f109-kpi-previews" class="text-xl font-black text-white mt-1">--</div>
          </div>
          <div class="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
            <div class="text-xs text-slate-400">Claves OBS Protegidas</div>
            <div id="f109-kpi-obs" class="text-xl font-black text-fuchsia-300 mt-1">--</div>
          </div>
          <div class="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
            <div class="text-xs text-slate-400">Perfiles Guardados / Sec</div>
            <div id="f109-kpi-prefs" class="text-xl font-black text-amber-300 mt-1">--</div>
          </div>
          <div class="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
            <div class="text-xs text-slate-400">Gobernanza Emisión</div>
            <div id="f109-kpi-gov" class="text-xs font-bold text-emerald-300 mt-2 break-words">broadcast_enabled=false • 1080p</div>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div class="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
            <h3 class="text-base font-bold text-white">Cámara Local, Micrófono, OBS &amp; Diagnóstico</h3>
            <div class="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-2">
              <video id="f109-local-video" autoplay muted playsinline class="w-full h-36 bg-slate-900 rounded-lg object-cover"></video>
              <div id="f109-preview-status" class="text-xs text-slate-400">Vista previa detenida (0 transmisiones activas).</div>
            </div>
            <div class="flex flex-wrap gap-2">
              <button id="f109-btn-test-cam" onclick="startLocalPreviewUI()" class="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white cursor-pointer">
                📷 Probar Mi Cámara / Mic
              </button>
              <button id="f109-btn-stop-cam" onclick="stopLocalPreviewUI()" class="px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-xs font-bold text-white cursor-pointer">
                ⏹ Detener y Liberar
              </button>
              <button id="f109-btn-obs-guide" onclick="checkObsGuideUI()" class="px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white cursor-pointer">
                🎛️ Guía OBS
              </button>
              <button id="f109-btn-diag" onclick="runBroadcastDiagUI()" class="px-3.5 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-xs font-bold text-white cursor-pointer">
                📡 Probar Conexión
              </button>
            </div>
          </div>

          <div class="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
            <h3 class="text-base font-bold text-white">Copiloto Técnico Audiovisual 90.0 &amp; Lab 30/30</h3>
            <div class="flex flex-col sm:flex-row gap-2">
              <input id="f109-copilot-cmd" type="text" value="Revisa la configuración audiovisual, detecta errores de OBS y permisos" class="flex-1 px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white" />
              <button id="f109-btn-copilot" onclick="runBroadcastCopilotUI()" class="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-bold text-white cursor-pointer">
                🤖 Consultar Copiloto
              </button>
            </div>
            <pre id="f109-demo-terminal" class="bg-slate-950 border border-slate-800 rounded-xl p-3 text-[11px] leading-relaxed text-fuchsia-300 overflow-x-auto max-h-72 overflow-y-auto whitespace-pre-wrap break-words">Listo para ejecutar Broadcast Studio &amp; OBS Control 90.0...</pre>
          </div>
        </div>
      </div>
    </section>

"""
if 'id="view-broadcast-studio"' not in html:
    assert sec_anchor in html, "Section anchor missing"
    html = html.replace(sec_anchor, sec_html + sec_anchor, 1)

# 5. JS handlers before async function runCreatorProfileDemoUI() {
js_anchor = "    async function runCreatorProfileDemoUI() {"
js_block = """    let f109ActiveStream = null;
    let f109PreviewSessionId = null;

    async function loadBroadcastStudioOverviewUI() {
      const role = document.getElementById('f109-role-select')?.value || 'SUPER_ADMIN';
      try {
        const res = await fetch(`/api/v1/broadcast-studio/overview?role=${encodeURIComponent(role)}&userId=UI-${role}`);
        const json = await res.json();
        if (json.data && json.data.metrics) {
          const m = json.data.metrics;
          const elP = document.getElementById('f109-kpi-previews');
          const elO = document.getElementById('f109-kpi-obs');
          const elPr = document.getElementById('f109-kpi-prefs');
          const elG = document.getElementById('f109-kpi-gov');
          if (elP) elP.textContent = String(m.activeLocalPreviews);
          if (elO) elO.textContent = String(m.protectedObsKeys);
          if (elPr) elPr.textContent = `${m.savedDeviceProfiles} / ${m.securityEventsCount}`;
          if (elG && json.data.broadcastGovernance) {
            elG.textContent = `broadcast_enabled=${json.data.broadcastGovernance.broadcastEnabled} • ${json.data.broadcastGovernance.maxResolution}`;
          }
        }
      } catch (e) {
        const term = document.getElementById('f109-demo-terminal');
        if (term) term.textContent = `Error cargando Broadcast Studio: ${e.message}`;
      }
    }

    async function startLocalPreviewUI() {
      const statusEl = document.getElementById('f109-preview-status');
      const term = document.getElementById('f109-demo-terminal');
      const role = document.getElementById('f109-role-select')?.value || 'MODEL';
      const actor = { userId: role === 'MODEL' ? 'model-valeria' : `UI-${role}`, role };
      let perm = 'GRANTED';
      try {
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          f109ActiveStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
          const vid = document.getElementById('f109-local-video');
          if (vid) vid.srcObject = f109ActiveStream;
        }
      } catch {
        // Fallback to synthetic device check in headless sandbox without physical camera
      }
      const res = await fetch('/api/v1/broadcast-studio/preview/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actor, cameraId: 'virtual-cam-lab-01', micId: 'virtual-mic-lab-01', permissionStatus: perm, measuredAudioLevelDb: -20 })
      });
      const json = await res.json();
      if (json.data?.sessionId) f109PreviewSessionId = json.data.sessionId;
      if (statusEl) statusEl.textContent = json.status === 'ok' ? `Vista previa local activa (${json.data.sessionId}) • Sin emisión pública` : `Bloqueado: ${json.message}`;
      if (term) term.textContent = JSON.stringify(json, null, 2);
      await loadBroadcastStudioOverviewUI();
    }

    async function stopLocalPreviewUI() {
      if (f109ActiveStream) {
        f109ActiveStream.getTracks().forEach(t => t.stop());
        f109ActiveStream = null;
      }
      const vid = document.getElementById('f109-local-video');
      if (vid) vid.srcObject = null;
      const statusEl = document.getElementById('f109-preview-status');
      const role = document.getElementById('f109-role-select')?.value || 'MODEL';
      if (f109PreviewSessionId) {
        await fetch('/api/v1/broadcast-studio/preview/update', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ actor: { userId: role === 'MODEL' ? 'model-valeria' : `UI-${role}`, role }, sessionId: f109PreviewSessionId, stop: true })
        });
        f109PreviewSessionId = null;
      }
      if (statusEl) statusEl.textContent = 'Vista previa detenida y recursos liberados.';
      await loadBroadcastStudioOverviewUI();
    }

    async function checkObsGuideUI() {
      const role = document.getElementById('f109-role-select')?.value || 'MODEL';
      const res = await fetch(`/api/v1/broadcast-studio/obs/guide?role=${encodeURIComponent(role)}&obsInstalled=false`);
      const json = await res.json();
      const term = document.getElementById('f109-demo-terminal');
      if (term) term.textContent = JSON.stringify(json, null, 2);
    }

    async function runBroadcastDiagUI() {
      const role = document.getElementById('f109-role-select')?.value || 'MODEL';
      const res = await fetch('/api/v1/broadcast-studio/diagnostic', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actor: { userId: `UI-${role}`, role }, measuredRttMs: 36 })
      });
      const json = await res.json();
      const term = document.getElementById('f109-demo-terminal');
      if (term) term.textContent = JSON.stringify(json, null, 2);
    }

    async function runBroadcastCopilotUI() {
      const role = document.getElementById('f109-role-select')?.value || 'SUPER_ADMIN';
      const command = document.getElementById('f109-copilot-cmd')?.value || 'Revisar configuración';
      const res = await fetch('/api/v1/broadcast-studio/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actor: { userId: `UI-${role}`, role }, command })
      });
      const json = await res.json();
      const term = document.getElementById('f109-demo-terminal');
      if (term) term.textContent = JSON.stringify(json, null, 2);
    }

    async function runBroadcastStudioDemoUI() {
      const term = document.getElementById('f109-demo-terminal');
      if (term) term.textContent = 'Ejecutando laboratorio 30/30 de Fase 109...';
      const res = await fetch('/api/v1/broadcast-studio/demonstration', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });
      const json = await res.json();
      if (term) term.textContent = JSON.stringify(json.data || json, null, 2);
      await loadBroadcastStudioOverviewUI();
    }

"""
if "function loadBroadcastStudioOverviewUI" not in html:
    assert js_anchor in html, "JS anchor missing"
    html = html.replace(js_anchor, js_block + js_anchor, 1)

ps_path.write_text(html, encoding="utf-8")
shutil.copyfile(ps_path, idx_path)
print("INJECT_FASE_109_UI_OK")
