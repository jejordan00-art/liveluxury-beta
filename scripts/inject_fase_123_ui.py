from pathlib import Path
import shutil

path = Path("platform_showcase.html")
html = path.read_text(encoding="utf-8")

opt_anchor = '<option value="continuous-quality">🧪 Continuous Quality &amp; Self-Healing 103.0 (Fase 122)</option>'
opt_new = opt_anchor + '\n          <option value="ops-observability">📡 Enterprise Operations &amp; Observability 104.0 (Fase 123)</option>'
assert opt_anchor in html, "Select option anchor missing"
html = html.replace(opt_anchor, opt_new, 1)

btn_anchor = """          <button id="btn-studio-shortcut-continuous-quality" onclick="switchView('continuous-quality'); loadContinuousQualityOverviewUI();" class="px-3.5 py-2 rounded-xl bg-cyan-700 hover:bg-cyan-600 border border-cyan-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            🧪 Quality 103.0
          </button>"""
btn_new = btn_anchor + """
          <button id="btn-studio-shortcut-ops-observability" onclick="switchView('ops-observability'); loadOpsObservabilityOverviewUI();" class="px-3.5 py-2 rounded-xl bg-teal-700 hover:bg-teal-600 border border-teal-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            📡 Ops 104.0
          </button>"""
assert btn_anchor in html, "Studio shortcut anchor missing"
html = html.replace(btn_anchor, btn_new, 1)

tool_anchor = """      if (viewName === 'continuous-quality' && typeof loadContinuousQualityOverviewUI === 'function') {
        loadContinuousQualityOverviewUI();
      }"""
tool_new = tool_anchor + """
      if (viewName === 'ops-observability' && typeof loadOpsObservabilityOverviewUI === 'function') {
        loadOpsObservabilityOverviewUI();
      }"""
assert tool_anchor in html, "handlePlatformTool anchor missing"
html = html.replace(tool_anchor, tool_new, 1)

sec_anchor = "    <!-- FASE 97: ROOM COMMERCE DRAWER ADAPTABLE (COMPATIBLE CON MINI-PLAYER FLOTANTE) -->"
sec_html = """    <!-- FASE 123: ENTERPRISE OPERATIONS & REAL-TIME OBSERVABILITY CENTER 104.0 -->
    <section id="view-ops-observability" class="hidden min-h-screen text-slate-100 p-4 sm:p-6 md:p-8 overflow-x-hidden" style="background: var(--ds-bg-graphite, #0b0d13);">
      <div class="max-w-7xl mx-auto space-y-6">
        <div class="rounded-2xl border border-teal-500/30 bg-gradient-to-r from-[#121626] via-[#122429] to-[#121626] p-5 sm:p-6 shadow-2xl">
          <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/15 border border-teal-400/30 text-teal-300 text-xs font-semibold mb-2">
                <span>FASE 123 · 104.0</span>
                <span>·</span>
                <span id="f123-broadcast-badge">Broadcast: DESHABILITADO · Máx 1920x1080</span>
              </div>
              <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">Enterprise Operations &amp; Observability 104.0</h1>
              <p class="text-slate-300 text-sm mt-1">Service Registry real, agrupación inteligente de alertas, logs redactados y visibilidad aislada por 6 roles.</p>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <select id="f123-role-select" onchange="loadOpsObservabilityOverviewUI()" class="px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-700 text-xs text-slate-100">
                <option value="ADMIN" selected>Administrador (admin-1)</option>
                <option value="SUPER_ADMIN">Super Admin (superadmin-1)</option>
                <option value="MODERATOR">Moderador (mod-1)</option>
                <option value="STUDIO">Estudio (studio-aurora-01)</option>
                <option value="MODEL">Modelo (creator_valentina)</option>
                <option value="VIEWER">Espectador (viewer-1)</option>
              </select>
              <button id="f123-btn-run-demo" onclick="f123RunLab()" class="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold shadow cursor-pointer transition">
                Ejecutar Lab 10/10
              </button>
            </div>
          </div>
          <div id="f123-demo-banner" class="hidden mt-4 rounded-xl border border-emerald-500/30 bg-emerald-950/30 p-3 text-xs text-emerald-200"></div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div class="rounded-2xl border border-slate-800 bg-[#121622] p-5 space-y-3">
            <div class="flex items-center justify-between gap-2">
              <h2 class="text-base font-bold text-white">Service Registry &amp; Health Checks</h2>
              <span id="f123-scope-badge" class="text-[11px] text-teal-300">Scope: GLOBAL_OPERATIONS</span>
            </div>
            <div id="f123-services-list" class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs"></div>
          </div>
          <div class="rounded-2xl border border-slate-800 bg-[#121622] p-5 space-y-3">
            <h2 class="text-base font-bold text-white">AI Operations Copilot 104.0</h2>
            <div class="flex gap-2">
              <input id="f123-copilot-input" type="text" placeholder="Consultar observabilidad o probar rechazo de saldos/logs..." class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white" />
              <button id="f123-btn-copilot" onclick="f123AskCopilot()" class="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-teal-500/40 text-xs font-semibold text-teal-200 cursor-pointer shrink-0">Consultar</button>
            </div>
            <div id="f123-copilot-output" class="rounded-xl bg-slate-950/70 border border-slate-800 p-3 text-xs text-slate-300">Copiloto 104.0 listo.</div>
          </div>
        </div>
      </div>
    </section>

"""
assert sec_anchor in html, "Section anchor missing"
html = html.replace(sec_anchor, sec_html + sec_anchor, 1)

script_anchor = "    async function loadContinuousQualityOverviewUI() {"
assert script_anchor in html, "Script anchor missing"

js_code = """    async function loadOpsObservabilityOverviewUI() {
      const role = document.getElementById('f123-role-select')?.value || 'ADMIN';
      const res = await fetch(`/api/v1/ops-observability/overview?role=${encodeURIComponent(role)}&userId=ops-ui`);
      const json = await res.json();
      if (json.status === 'ok' && json.data) {
        const badge = document.getElementById('f123-broadcast-badge');
        if (badge) {
          const b = json.data.broadcastPolicy?.broadcastEnabled ? 'HABILITADO' : 'DESHABILITADO';
          badge.textContent = `Broadcast: ${b} · Máx ${json.data.maxResolution || '1920x1080'}`;
        }
        const scope = document.getElementById('f123-scope-badge');
        if (scope) scope.textContent = `Scope: ${json.data.visibilityScope}`;
        const sList = document.getElementById('f123-services-list');
        if (sList) {
          sList.innerHTML = (json.data.services || []).map((s) => `
            <div class="rounded-xl border border-slate-800 bg-slate-900/70 p-2.5 flex items-center justify-between gap-2">
              <span class="text-slate-200 font-medium">${s.name}</span>
              <span class="px-2 py-0.5 rounded text-[10px] font-bold ${s.state === 'HEALTHY' ? 'bg-emerald-500/20 text-emerald-200' : 'bg-amber-500/20 text-amber-200'}">${s.state}</span>
            </div>
          `).join('');
        }
      }
    }

    async function f123AskCopilot() {
      const role = document.getElementById('f123-role-select')?.value || 'ADMIN';
      const prompt = document.getElementById('f123-copilot-input')?.value || 'Resume estado de servicios';
      const out = document.getElementById('f123-copilot-output');
      const res = await fetch('/api/v1/ops-observability/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actor: { actorId: 'ops-ui', role }, prompt })
      });
      const json = await res.json();
      if (out) {
        out.textContent = json.status === 'ok'
          ? `${json.data.summary} (Broadcast=${json.data.broadcastEnabled}, Máx=${json.data.maxResolution})`
          : `HTTP ${res.status}: ${json.message}`;
      }
    }

    async function f123RunLab() {
      const res = await fetch('/api/v1/ops-observability/demonstration', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });
      const json = await res.json();
      const banner = document.getElementById('f123-demo-banner');
      if (banner && json.status === 'ok') {
        banner.classList.remove('hidden');
        banner.textContent = `Ops Fase 123: ${json.data.passedCount}/${json.data.totalCount} escenarios aprobados · broadcastEnabled=${json.data.broadcastEnabledAtEnd} · maxResolution=${json.data.maxResolution}`;
      }
    }

"""

html = html.replace(script_anchor, js_code + script_anchor, 1)
path.write_text(html, encoding="utf-8")
shutil.copyfile("platform_showcase.html", "index.html")
print("INJECTED_FASE_123_UI_OK")
