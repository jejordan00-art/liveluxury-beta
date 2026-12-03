from pathlib import Path
import shutil

path = Path("platform_showcase.html")
html = path.read_text(encoding="utf-8")

opt_anchor = '<option value="ops-observability">📡 Enterprise Operations &amp; Observability 104.0 (Fase 123)</option>'
opt_new = opt_anchor + '\n          <option value="infra-streaming">⚡ Infrastructure &amp; Streaming Scalability 105.0 (Fase 124)</option>'
assert opt_anchor in html, "Select option anchor missing"
html = html.replace(opt_anchor, opt_new, 1)

btn_anchor = """          <button id="btn-studio-shortcut-ops-observability" onclick="switchView('ops-observability'); loadOpsObservabilityOverviewUI();" class="px-3.5 py-2 rounded-xl bg-teal-700 hover:bg-teal-600 border border-teal-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            📡 Ops 104.0
          </button>"""
btn_new = btn_anchor + """
          <button id="btn-studio-shortcut-infra-streaming" onclick="switchView('infra-streaming'); loadInfraStreamingOverviewUI();" class="px-3.5 py-2 rounded-xl bg-blue-700 hover:bg-blue-600 border border-blue-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            ⚡ Infra 105.0
          </button>"""
assert btn_anchor in html, "Studio shortcut anchor missing"
html = html.replace(btn_anchor, btn_new, 1)

tool_anchor = """      if (viewName === 'ops-observability' && typeof loadOpsObservabilityOverviewUI === 'function') {
        loadOpsObservabilityOverviewUI();
      }"""
tool_new = tool_anchor + """
      if (viewName === 'infra-streaming' && typeof loadInfraStreamingOverviewUI === 'function') {
        loadInfraStreamingOverviewUI();
      }"""
assert tool_anchor in html, "handlePlatformTool anchor missing"
html = html.replace(tool_anchor, tool_new, 1)

sec_anchor = "    <!-- FASE 97: ROOM COMMERCE DRAWER ADAPTABLE (COMPATIBLE CON MINI-PLAYER FLOTANTE) -->"
sec_html = """    <!-- FASE 124: INFRASTRUCTURE OPTIMIZATION & STREAMING SCALABILITY CENTER 105.0 -->
    <section id="view-infra-streaming" class="hidden min-h-screen text-slate-100 p-4 sm:p-6 md:p-8 overflow-x-hidden" style="background: var(--ds-bg-graphite, #0b0d13);">
      <div class="max-w-7xl mx-auto space-y-6">
        <div class="rounded-2xl border border-blue-500/30 bg-gradient-to-r from-[#121626] via-[#131d36] to-[#121626] p-5 sm:p-6 shadow-2xl">
          <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/15 border border-blue-400/30 text-blue-300 text-xs font-semibold mb-2">
                <span>FASE 124 · 105.0</span>
                <span>·</span>
                <span id="f124-broadcast-badge">Broadcast: DESHABILITADO · Máx 1920x1080</span>
              </div>
              <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">Infrastructure &amp; Streaming Scalability 105.0</h1>
              <p class="text-slate-300 text-sm mt-1">Infraestructura real, perfiles 360p–1080p, caché segura (bloqueo PPV 403), reconexión controlada y mediciones reales.</p>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <button id="f124-btn-run-demo" onclick="f124RunLab()" class="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow cursor-pointer transition">
                Ejecutar Lab 8/8
              </button>
            </div>
          </div>
          <div id="f124-demo-banner" class="hidden mt-4 rounded-xl border border-emerald-500/30 bg-emerald-950/30 p-3 text-xs text-emerald-200"></div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div class="rounded-2xl border border-slate-800 bg-[#121622] p-5 space-y-3">
            <h2 class="text-base font-bold text-white">Infraestructura Real &amp; Perfiles (≤1080p)</h2>
            <div id="f124-infra-box" class="rounded-xl bg-slate-900/70 border border-slate-800 p-3 text-xs text-slate-300">Cargando...</div>
            <div id="f124-profiles-list" class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs"></div>
          </div>
          <div class="rounded-2xl border border-slate-800 bg-[#121622] p-5 space-y-3">
            <h2 class="text-base font-bold text-white">Copiloto de Infraestructura 105.0</h2>
            <div id="f124-baseline-box" class="rounded-xl bg-slate-900/70 border border-slate-800 p-3 text-xs text-slate-300">Midiendo...</div>
            <div class="flex gap-2">
              <input id="f124-copilot-input" type="text" placeholder="Consultar infraestructura o probar rechazo 4K/emisión pública..." class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white" />
              <button id="f124-btn-copilot" onclick="f124AskCopilot()" class="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-blue-500/40 text-xs font-semibold text-blue-200 cursor-pointer shrink-0">Consultar</button>
            </div>
            <div id="f124-copilot-output" class="rounded-xl bg-slate-950/70 border border-slate-800 p-3 text-xs text-slate-300">Copiloto 105.0 listo.</div>
          </div>
        </div>
      </div>
    </section>

"""
assert sec_anchor in html, "Section anchor missing"
html = html.replace(sec_anchor, sec_html + sec_anchor, 1)

script_anchor = "    async function loadOpsObservabilityOverviewUI() {"
assert script_anchor in html, "Script anchor missing"

js_code = """    async function loadInfraStreamingOverviewUI() {
      const res = await fetch('/api/v1/infra-streaming/overview?role=SUPER_ADMIN&userId=sa-124');
      const json = await res.json();
      if (json.status === 'ok' && json.data) {
        const inf = json.data.realInfrastructure;
        const badge = document.getElementById('f124-broadcast-badge');
        if (badge && inf) {
          const b = inf.broadcastEnabled ? 'HABILITADO' : 'DESHABILITADO';
          badge.textContent = `Broadcast: ${b} · Máx ${inf.maxResolution || '1920x1080'}`;
        }
        const iBox = document.getElementById('f124-infra-box');
        if (iBox && inf) {
          iBox.textContent = `${inf.runtime} · Docker: ${(inf.dockerServicesDefined || []).join(', ')} · externalMediaServerInstalled=${inf.externalMediaServerInstalled}`;
        }
        const pList = document.getElementById('f124-profiles-list');
        if (pList) {
          pList.innerHTML = (json.data.videoProfiles || []).map((p) => `
            <div class="rounded-xl border border-slate-800 bg-slate-900/70 p-2.5 text-center">
              <div class="font-bold text-white">${p.profileId}</div>
              <div class="text-slate-400 text-[10px]">${p.width}x${p.height} · ${p.maxBitrateKbps}kbps</div>
            </div>
          `).join('');
        }
        const bBox = document.getElementById('f124-baseline-box');
        if (bBox && json.data.baseline) {
          const bl = json.data.baseline;
          bBox.textContent = `RSS: ${bl.rssMb} MB · Heap: ${bl.heapUsedMb} MB · 100 lecturas caché pública: ${bl.cache100ReadsMs} ms (fabricatedBenchmarks=${bl.fabricatedBenchmarks})`;
        }
      }
    }

    async function f124AskCopilot() {
      const prompt = document.getElementById('f124-copilot-input')?.value || 'Resume estado de infraestructura';
      const out = document.getElementById('f124-copilot-output');
      const res = await fetch('/api/v1/infra-streaming/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actor: { actorId: 'admin-1', role: 'ADMIN' }, prompt })
      });
      const json = await res.json();
      if (out) {
        out.textContent = json.status === 'ok'
          ? `${json.data.summary} (Broadcast=${json.data.broadcastEnabled}, Máx=${json.data.maxResolution})`
          : `HTTP ${res.status}: ${json.message}`;
      }
    }

    async function f124RunLab() {
      const res = await fetch('/api/v1/infra-streaming/demonstration', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });
      const json = await res.json();
      const banner = document.getElementById('f124-demo-banner');
      if (banner && json.status === 'ok') {
        banner.classList.remove('hidden');
        banner.textContent = `Infra Fase 124: ${json.data.passedCount}/${json.data.totalCount} checks aprobados · broadcastEnabled=${json.data.broadcastEnabledAtEnd} · maxResolution=${json.data.maxResolution}`;
      }
    }

"""

html = html.replace(script_anchor, js_code + script_anchor, 1)
path.write_text(html, encoding="utf-8")
shutil.copyfile("platform_showcase.html", "index.html")
print("INJECTED_FASE_124_UI_OK")
