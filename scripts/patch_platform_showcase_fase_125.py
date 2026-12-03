from pathlib import Path

SHOWCASE_PATH = Path("d:/proyectos/webcams/platform_showcase.html")
INDEX_PATH = Path("d:/proyectos/webcams/index.html")

html = SHOWCASE_PATH.read_text(encoding="utf-8")

# 1. Option in selector
OPT_ANCHOR = '<option value="infra-streaming">⚡ Infrastructure &amp; Streaming Scalability 105.0 (Fase 124)</option>'
OPT_NEW = OPT_ANCHOR + '\n              <option value="creator-broadcast-125">🎥 Creator Studio, OBS &amp; Broadcast 106.0 (Fase 125)</option>'
if 'value="creator-broadcast-125"' not in html:
    assert OPT_ANCHOR in html, "OPT_ANCHOR not found"
    html = html.replace(OPT_ANCHOR, OPT_NEW, 1)

# 2. Studio shortcut button
BTN_ANCHOR = """          <button id="btn-studio-shortcut-infra-streaming" onclick="switchView('infra-streaming'); loadInfraStreamingOverviewUI();" class="px-3.5 py-2 rounded-xl bg-blue-700 hover:bg-blue-600 border border-blue-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            ⚡ Infra 105.0
          </button>"""
BTN_NEW = BTN_ANCHOR + """
          <button id="btn-studio-shortcut-creator-broadcast-125" onclick="switchView('creator-broadcast-125'); loadCreatorBroadcast125OverviewUI();" class="px-3.5 py-2 rounded-xl bg-fuchsia-700 hover:bg-fuchsia-600 border border-fuchsia-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            🎥 Studio 106.0
          </button>"""
if 'btn-studio-shortcut-creator-broadcast-125' not in html:
    assert BTN_ANCHOR in html, "BTN_ANCHOR not found"
    html = html.replace(BTN_ANCHOR, BTN_NEW, 1)

# 3. switchView / handlePlatformTool hook
HOOK_ANCHOR = """      if (viewName === 'infra-streaming' && typeof loadInfraStreamingOverviewUI === 'function') {
        loadInfraStreamingOverviewUI();
      }"""
HOOK_NEW = HOOK_ANCHOR + """
      if (viewName === 'creator-broadcast-125' && typeof loadCreatorBroadcast125OverviewUI === 'function') {
        loadCreatorBroadcast125OverviewUI();
      }"""
if "viewName === 'creator-broadcast-125'" not in html:
    assert HOOK_ANCHOR in html, "HOOK_ANCHOR not found"
    html = html.replace(HOOK_ANCHOR, HOOK_NEW, 1)

# 4. Section #view-creator-broadcast-125
SEC_ANCHOR = "    <!-- FASE 97: ROOM COMMERCE DRAWER ADAPTABLE (COMPATIBLE CON MINI-PLAYER FLOTANTE) -->"
SEC_NEW = """    <!-- FASE 125: CREATOR STUDIO, OBS & BROADCASTING EXPERIENCE 106.0 -->
    <section id="view-creator-broadcast-125" class="hidden max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div class="rounded-3xl border border-fuchsia-500/30 bg-slate-900/90 p-6 shadow-2xl">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-400/30">
              FASE 125 · CREATOR STUDIO &amp; BROADCAST EXPERIENCE 106.0
            </span>
            <h2 class="text-2xl sm:text-3xl font-black text-white mt-2">
              🎥 Creator Studio Profesional, OBS &amp; Control Audiovisual 106.0
            </h2>
            <p class="text-sm text-slate-300 mt-1">
              Vista previa local aislada (<code class="text-amber-300">LOCAL_PREVIEW != LIVE</code>), escenas OBS, alertas desde ledger confirmado y tope estricto 1080p.
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <select id="f125-role-select" onchange="loadCreatorBroadcast125OverviewUI()" class="rounded-xl bg-slate-800 border border-slate-700 text-xs text-white px-3 py-2">
              <option value="MODEL">MODEL (Camila 125)</option>
              <option value="STUDIO">STUDIO (Asignado)</option>
              <option value="VIEWER">VIEWER (Solo lectura segura)</option>
              <option value="MODERATOR">MODERATOR (Seguridad)</option>
              <option value="ADMIN">ADMIN (Operaciones)</option>
              <option value="SUPER_ADMIN">SUPER_ADMIN (Gobernanza)</option>
            </select>
            <button id="f125-btn-refresh" onclick="loadCreatorBroadcast125OverviewUI()" class="px-4 py-2 rounded-xl bg-fuchsia-600 hover:bg-fuchsia-500 text-white text-xs font-bold cursor-pointer">
              🔄 Sincronizar Studio
            </button>
            <button id="f125-btn-lab18" onclick="runCreatorBroadcast125Lab18UI()" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer">
              🧪 Lab Audiovisual (18/18)
            </button>
          </div>
        </div>

        <div id="f125-policy-banner" class="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div class="rounded-2xl bg-slate-800/80 border border-slate-700 p-3">
            <div class="text-slate-400">Broadcast Global</div>
            <div id="f125-stat-broadcast" class="text-sm font-bold text-amber-300 mt-0.5">false (SAFE)</div>
          </div>
          <div class="rounded-2xl bg-slate-800/80 border border-slate-700 p-3">
            <div class="text-slate-400">Resolución Máxima</div>
            <div id="f125-stat-maxres" class="text-sm font-bold text-emerald-300 mt-0.5">1920x1080 (1080p)</div>
          </div>
          <div class="rounded-2xl bg-slate-800/80 border border-slate-700 p-3">
            <div class="text-slate-400">Estado Vista Previa</div>
            <div id="f125-stat-preview" class="text-sm font-bold text-cyan-300 mt-0.5">IDLE</div>
          </div>
          <div class="rounded-2xl bg-slate-800/80 border border-slate-700 p-3">
            <div class="text-slate-400">Lab Audiovisual</div>
            <div id="f125-stat-lab" class="text-sm font-bold text-fuchsia-300 mt-0.5">Listo (18 checks)</div>
          </div>
        </div>
      </div>

      <!-- Layout 3 columnas en escritorio / apilado en móvil -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <!-- Columna izquierda: Escenas OBS, Overlays y Widgets -->
        <div class="lg:col-span-3 rounded-3xl border border-slate-800 bg-slate-900/85 p-5 space-y-4">
          <h3 class="text-sm font-bold text-white uppercase tracking-wider">🎬 Escenas OBS &amp; Widgets</h3>
          <div class="space-y-2">
            <button id="f125-scene-main" onclick="switchCreatorBroadcast125SceneUI('scene-main-cam')" class="w-full text-left px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-white font-semibold cursor-pointer">
              📹 Main Cam 1080p
            </button>
            <button id="f125-scene-chat" onclick="switchCreatorBroadcast125SceneUI('scene-chat-chill')" class="w-full text-left px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-white font-semibold cursor-pointer">
              💬 Chat &amp; Chill
            </button>
            <button id="f125-scene-goal" onclick="switchCreatorBroadcast125SceneUI('scene-goal-stage')" class="w-full text-left px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-white font-semibold cursor-pointer">
              🎯 Tip Goal Stage
            </button>
            <button id="f125-scene-brb" onclick="switchCreatorBroadcast125SceneUI('scene-privacy-brb')" class="w-full text-left px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-amber-300 font-semibold cursor-pointer">
              🛡️ BRB / Privacy Pause
            </button>
          </div>
          <div class="pt-3 border-t border-slate-800 space-y-2">
            <div class="text-xs text-slate-400">Escena Activa: <span id="f125-active-scene" class="text-fuchsia-300 font-bold">scene-main-cam</span></div>
            <button id="f125-btn-confirmed-alert" onclick="triggerCreatorBroadcast125AlertUI(true)" class="w-full px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white cursor-pointer">
              🔔 Probar Alerta Ledger Confirmada
            </button>
            <button id="f125-btn-fake-alert" onclick="triggerCreatorBroadcast125AlertUI(false)" class="w-full px-3 py-2 rounded-xl bg-rose-900/60 hover:bg-rose-800/70 border border-rose-500/40 text-xs font-bold text-rose-200 cursor-pointer">
              🚫 Probar Rechazo Token Falso (422)
            </button>
          </div>
        </div>

        <!-- Columna central: Vista Previa Local, Encuadre, Espejo y Tope 1080p -->
        <div class="lg:col-span-6 rounded-3xl border border-slate-800 bg-slate-900/85 p-5 space-y-4">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-white uppercase tracking-wider">👁️ Vista Previa Local (Aislada)</h3>
            <span id="f125-live-badge" class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-500/20 text-amber-300 border border-amber-400/30">
              LOCAL_PREVIEW != LIVE
            </span>
          </div>
          <div id="f125-preview-stage" class="rounded-2xl bg-slate-950 border border-slate-800 h-56 flex flex-col items-center justify-center p-4 text-center">
            <div class="text-3xl mb-2">🎥</div>
            <div id="f125-preview-title" class="text-sm font-bold text-white">Vista Previa Local en Reposo</div>
            <div id="f125-preview-sub" class="text-xs text-slate-400 mt-1">Sin emisión pública, sin sala ni tokens simulados.</div>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button id="f125-btn-preview-start" onclick="toggleCreatorBroadcast125PreviewUI(true)" class="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white cursor-pointer">
              ▶ Iniciar Preview
            </button>
            <button id="f125-btn-preview-stop" onclick="toggleCreatorBroadcast125PreviewUI(false)" class="px-3 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-xs font-bold text-white cursor-pointer">
              ⏹ Liberar Dispositivos
            </button>
            <button id="f125-btn-mirror" onclick="updateCreatorBroadcast125FramingUI({ mirrorToggle: true })" class="px-3 py-2 rounded-xl bg-cyan-700 hover:bg-cyan-600 text-xs font-bold text-white cursor-pointer">
              🪞 Espejo Preview
            </button>
            <button id="f125-btn-reject-4k" onclick="updateCreatorBroadcast125FramingUI({ test4k: true })" class="px-3 py-2 rounded-xl bg-rose-700 hover:bg-rose-600 text-xs font-bold text-white cursor-pointer">
              ⛔ Probar 4K (422)
            </button>
          </div>
          <div id="f125-framing-summary" class="text-xs text-slate-300 bg-slate-800/60 rounded-xl p-3">
            Encuadre: 16:9 · Espejo: true · Zoom: 100% · Tope: 1920x1080
          </div>
        </div>

        <!-- Columna derecha: Copiloto IA 106.0, Reconexión y Diagnóstico -->
        <div class="lg:col-span-3 rounded-3xl border border-slate-800 bg-slate-900/85 p-5 space-y-4">
          <h3 class="text-sm font-bold text-white uppercase tracking-wider">🤖 Copiloto 106.0 &amp; Reconexión</h3>
          <div class="space-y-2">
            <button id="f125-btn-copilot-ok" onclick="askCreatorBroadcast125CopilotUI('RECOMMEND_SETUP')" class="w-full px-3 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-xs font-bold text-white cursor-pointer">
              ✨ Recomendación IA Segura
            </button>
            <button id="f125-btn-copilot-forbid" onclick="askCreatorBroadcast125CopilotUI('ENABLE_CAMERA')" class="w-full px-3 py-2 rounded-xl bg-rose-900/60 hover:bg-rose-800/70 border border-rose-500/40 text-xs font-bold text-rose-200 cursor-pointer">
              🔒 Bloquear IA Encender Cámara (403)
            </button>
            <button id="f125-btn-diagnostics" onclick="runCreatorBroadcast125DiagnosticsUI()" class="w-full px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-cyan-300 cursor-pointer">
              🩺 Diagnóstico Cámara/Mic/OBS
            </button>
            <button id="f125-btn-audio-mute" onclick="toggleCreatorBroadcast125MuteUI()" class="w-full px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-amber-300 cursor-pointer">
              🎙️ Silenciar / Activar Micrófono
            </button>
          </div>
          <pre id="f125-output-log" class="text-[11px] text-emerald-300 bg-slate-950 border border-slate-800 rounded-xl p-3 max-h-48 overflow-auto whitespace-pre-wrap">Listo para operar Creator Studio 106.0.</pre>
        </div>
      </div>
    </section>

""" + SEC_ANCHOR

if 'id="view-creator-broadcast-125"' not in html:
    assert SEC_ANCHOR in html, "SEC_ANCHOR not found"
    html = html.replace(SEC_ANCHOR, SEC_NEW, 1)

# 5. JS functions
JS_ANCHOR = "    async function loadInfraStreamingOverviewUI() {"
JS_NEW = """    let f125MirrorState = true;
    let f125MutedState = false;

    function f125ActorPayload() {
      const roleEl = document.getElementById('f125-role-select');
      const role = roleEl ? roleEl.value : 'MODEL';
      return {
        role,
        userId: role === 'MODEL' ? 'model-camila-125' : `user-${role.toLowerCase()}-125`,
        modelId: 'model-camila-125',
      };
    }

    function f125WriteLog(title, payload) {
      const el = document.getElementById('f125-output-log');
      if (el) {
        el.textContent = `[${title}]\\n` + JSON.stringify(payload, null, 2);
      }
    }

    async function loadCreatorBroadcast125OverviewUI() {
      const actor = f125ActorPayload();
      const res = await fetch(`/api/v1/creator-broadcast-125/overview?role=${encodeURIComponent(actor.role)}&userId=${encodeURIComponent(actor.userId)}&modelId=${encodeURIComponent(actor.modelId)}`);
      const json = await res.json();
      const data = json.data || {};
      const policies = data.policies || data.publicStatus || {};
      const bEl = document.getElementById('f125-stat-broadcast');
      const rEl = document.getElementById('f125-stat-maxres');
      const pEl = document.getElementById('f125-stat-preview');
      const sEl = document.getElementById('f125-active-scene');
      if (bEl) bEl.textContent = `${Boolean(policies.broadcastEnabled)} (SAFE)`;
      if (rEl) rEl.textContent = `${policies.maxResolution || '1920x1080'} (1080p)`;
      if (pEl) pEl.textContent = data.preview ? data.preview.state : (policies.streamState || 'OFFLINE_SAFE');
      if (sEl && data.obs) sEl.textContent = data.obs.activeSceneId;
      if (data.framing) {
        f125MirrorState = Boolean(data.framing.mirrorPreview);
        const fs = document.getElementById('f125-framing-summary');
        if (fs) {
          fs.textContent = `Encuadre: ${data.framing.aspectRatio} · Espejo: ${data.framing.mirrorPreview} · Zoom: ${data.framing.zoomPercent}% · Tope: ${data.framing.targetResolution}`;
        }
      }
      f125WriteLog('OVERVIEW', json);
    }

    async function toggleCreatorBroadcast125PreviewUI(start) {
      const actor = f125ActorPayload();
      const endpoint = start ? '/api/v1/creator-broadcast-125/preview/start' : '/api/v1/creator-broadcast-125/devices/release';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(actor),
      });
      const json = await res.json();
      const titleEl = document.getElementById('f125-preview-title');
      const subEl = document.getElementById('f125-preview-sub');
      const pEl = document.getElementById('f125-stat-preview');
      if (res.ok && start) {
        if (titleEl) titleEl.textContent = 'Vista Previa Local Activa (Aislada)';
        if (subEl) subEl.textContent = `isLive=${json.data.isLive} · generatesTokens=${json.data.generatesTokens}`;
        if (pEl) pEl.textContent = json.data.state;
      } else if (res.ok && !start) {
        if (titleEl) titleEl.textContent = 'Dispositivos Liberados Limpiamente';
        if (subEl) subEl.textContent = 'Cámara y micrófono liberados; vista previa IDLE.';
        if (pEl) pEl.textContent = 'IDLE';
      }
      f125WriteLog(start ? 'PREVIEW_START' : 'DEVICES_RELEASE', json);
    }

    async function switchCreatorBroadcast125SceneUI(sceneId) {
      const actor = f125ActorPayload();
      const res = await fetch('/api/v1/creator-broadcast-125/obs/scene', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...actor, sceneId }),
      });
      const json = await res.json();
      if (res.ok && json.data) {
        const sEl = document.getElementById('f125-active-scene');
        if (sEl) sEl.textContent = json.data.activeSceneId;
      }
      f125WriteLog('OBS_SCENE', json);
    }

    async function triggerCreatorBroadcast125AlertUI(confirmed) {
      const actor = f125ActorPayload();
      const res = await fetch('/api/v1/creator-broadcast-125/obs/token-alert', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          ...actor,
          confirmedLedgerTxId: confirmed ? 'tx-ui-confirmed-125' : '',
          confirmed,
          amountTokens: 50,
        }),
      });
      const json = await res.json();
      f125WriteLog(confirmed ? 'TOKEN_ALERT_OK' : 'TOKEN_ALERT_REJECTED_422', json);
    }

    async function updateCreatorBroadcast125FramingUI(opts) {
      const actor = f125ActorPayload();
      const body = { ...actor };
      if (opts && opts.mirrorToggle) {
        f125MirrorState = !f125MirrorState;
        body.mirrorPreview = f125MirrorState;
      }
      if (opts && opts.test4k) {
        body.targetResolution = '3840x2160';
      }
      const res = await fetch('/api/v1/creator-broadcast-125/framing', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (res.ok && json.data) {
        const fs = document.getElementById('f125-framing-summary');
        if (fs) {
          fs.textContent = `Encuadre: ${json.data.aspectRatio} · Espejo: ${json.data.mirrorPreview} · Zoom: ${json.data.zoomPercent}% · Tope: ${json.data.targetResolution}`;
        }
      }
      f125WriteLog(opts && opts.test4k ? 'REJECT_4K_422' : 'FRAMING_UPDATE', json);
    }

    async function toggleCreatorBroadcast125MuteUI() {
      const actor = f125ActorPayload();
      f125MutedState = !f125MutedState;
      const res = await fetch('/api/v1/creator-broadcast-125/audio', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...actor, micMuted: f125MutedState }),
      });
      const json = await res.json();
      f125WriteLog('AUDIO_MUTE', json);
    }

    async function runCreatorBroadcast125DiagnosticsUI() {
      const actor = f125ActorPayload();
      const res = await fetch(`/api/v1/creator-broadcast-125/diagnostics?role=${encodeURIComponent(actor.role)}&modelId=${encodeURIComponent(actor.modelId)}`);
      const json = await res.json();
      f125WriteLog('DIAGNOSTICS', json);
    }

    async function askCreatorBroadcast125CopilotUI(action) {
      const actor = f125ActorPayload();
      const res = await fetch('/api/v1/creator-broadcast-125/copilot', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...actor, action }),
      });
      const json = await res.json();
      f125WriteLog(`COPILOT_${action}`, json);
    }

    async function runCreatorBroadcast125Lab18UI() {
      const actor = f125ActorPayload();
      const res = await fetch('/api/v1/creator-broadcast-125/lab-18', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(actor),
      });
      const json = await res.json();
      const labEl = document.getElementById('f125-stat-lab');
      if (res.ok && json.data && labEl) {
        labEl.textContent = `${json.data.passed}/${json.data.total} Aprobados`;
      }
      f125WriteLog('AUDIOVISUAL_LAB_18', json);
    }

""" + JS_ANCHOR

if "async function loadCreatorBroadcast125OverviewUI" not in html:
    assert JS_ANCHOR in html, "JS_ANCHOR not found"
    html = html.replace(JS_ANCHOR, JS_NEW, 1)

SHOWCASE_PATH.write_text(html, encoding="utf-8")
INDEX_PATH.write_text(html, encoding="utf-8")
print("Patched platform_showcase.html and synced index.html successfully.")
