from pathlib import Path
import shutil

path = Path("platform_showcase.html")
html = path.read_text(encoding="utf-8")

opt_anchor = '<option value="post-dev-audit">🔧 Post-Dev Audit &amp; Bug Remediation 102.0 (Fase 121)</option>'
opt_new = opt_anchor + '\n          <option value="continuous-quality">🧪 Continuous Quality &amp; Self-Healing 103.0 (Fase 122)</option>'
assert opt_anchor in html, "Select option anchor missing"
html = html.replace(opt_anchor, opt_new, 1)

btn_anchor = """          <button id="btn-studio-shortcut-post-dev-audit" onclick="switchView('post-dev-audit'); loadPostDevAuditOverviewUI();" class="px-3.5 py-2 rounded-xl bg-fuchsia-700 hover:bg-fuchsia-600 border border-fuchsia-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            🔧 Post-Dev 102.0
          </button>"""
btn_new = btn_anchor + """
          <button id="btn-studio-shortcut-continuous-quality" onclick="switchView('continuous-quality'); loadContinuousQualityOverviewUI();" class="px-3.5 py-2 rounded-xl bg-cyan-700 hover:bg-cyan-600 border border-cyan-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            🧪 Quality 103.0
          </button>"""
assert btn_anchor in html, "Studio shortcut anchor missing"
html = html.replace(btn_anchor, btn_new, 1)

tool_anchor = """      if (viewName === 'post-dev-audit' && typeof loadPostDevAuditOverviewUI === 'function') {
        loadPostDevAuditOverviewUI();
      }"""
tool_new = tool_anchor + """
      if (viewName === 'continuous-quality' && typeof loadContinuousQualityOverviewUI === 'function') {
        loadContinuousQualityOverviewUI();
      }"""
assert tool_anchor in html, "handlePlatformTool anchor missing"
html = html.replace(tool_anchor, tool_new, 1)

sec_anchor = "    <!-- FASE 97: ROOM COMMERCE DRAWER ADAPTABLE (COMPATIBLE CON MINI-PLAYER FLOTANTE) -->"
sec_html = """    <!-- FASE 122: CONTINUOUS QUALITY & CONTROLLED SELF-HEALING CENTER 103.0 -->
    <section id="view-continuous-quality" class="hidden min-h-screen text-slate-100 p-4 sm:p-6 md:p-8 overflow-x-hidden" style="background: var(--ds-bg-graphite, #0b0d13);">
      <div class="max-w-7xl mx-auto space-y-6">
        <div class="rounded-2xl border border-cyan-500/30 bg-gradient-to-r from-[#121626] via-[#122230] to-[#121626] p-5 sm:p-6 shadow-2xl">
          <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 text-xs font-semibold mb-2">
                <span>FASE 122 · 103.0</span>
                <span>·</span>
                <span id="f122-broadcast-badge">Broadcast: DESHABILITADO · Máx 1920x1080</span>
              </div>
              <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">Continuous Quality &amp; Controlled Self-Healing 103.0</h1>
              <p class="text-slate-300 text-sm mt-1">Autorreparación por 3 niveles de riesgo, selección inteligente de pruebas y aprobación humana obligatoria en cambios críticos.</p>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <span id="f122-inv-badge" class="px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-cyan-200 text-xs font-bold">213 suites .test.ts</span>
              <button id="f122-btn-run-demo" onclick="f122RunLab()" class="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold shadow cursor-pointer transition">
                Ejecutar Lab 8/8
              </button>
            </div>
          </div>
          <div id="f122-demo-banner" class="hidden mt-4 rounded-xl border border-emerald-500/30 bg-emerald-950/30 p-3 text-xs text-emerald-200"></div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div class="rounded-2xl border border-slate-800 bg-[#121622] p-5 space-y-3">
            <h2 class="text-base font-bold text-white">Propuestas de Autorreparación Controlada</h2>
            <div id="f122-proposals-list" class="space-y-2 text-xs"></div>
          </div>
          <div class="rounded-2xl border border-slate-800 bg-[#121622] p-5 space-y-3">
            <h2 class="text-base font-bold text-white">Copiloto de Calidad 103.0</h2>
            <div class="flex gap-2">
              <input id="f122-copilot-input" type="text" placeholder="Consultar calidad o probar rechazo de cambio crítico autónomo..." class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white" />
              <button id="f122-btn-copilot" onclick="f122AskCopilot()" class="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-cyan-500/40 text-xs font-semibold text-cyan-200 cursor-pointer shrink-0">Consultar</button>
            </div>
            <div id="f122-copilot-output" class="rounded-xl bg-slate-950/70 border border-slate-800 p-3 text-xs text-slate-300">Copiloto 103.0 listo.</div>
          </div>
        </div>
      </div>
    </section>

"""
assert sec_anchor in html, "Section anchor missing"
html = html.replace(sec_anchor, sec_html + sec_anchor, 1)

script_anchor = "    async function loadPostDevAuditOverviewUI() {"
assert script_anchor in html, "Script anchor missing"

js_code = """    async function loadContinuousQualityOverviewUI() {
      const res = await fetch('/api/v1/continuous-quality/overview?role=SUPER_ADMIN&userId=sa-122');
      const json = await res.json();
      if (json.status === 'ok' && json.data) {
        const badge = document.getElementById('f122-broadcast-badge');
        if (badge) {
          const b = json.data.broadcastPolicy?.broadcastEnabled ? 'HABILITADO' : 'DESHABILITADO';
          badge.textContent = `Broadcast: ${b} · Máx ${json.data.maxResolution || '1920x1080'}`;
        }
        const pList = document.getElementById('f122-proposals-list');
        if (pList) {
          pList.innerHTML = (json.data.proposals || []).map((p) => `
            <div class="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
              <div class="flex items-center justify-between gap-2">
                <span class="font-bold text-white">${p.proposalId} · ${p.title}</span>
                <span class="px-2 py-0.5 rounded bg-slate-800 text-cyan-300 text-[10px]">${p.riskLevel} · ${p.status}</span>
              </div>
              <div class="text-slate-400 mt-1">${p.targetFile} (${p.isolatedBranch})</div>
            </div>
          `).join('');
        }
      }
    }

    async function f122AskCopilot() {
      const prompt = document.getElementById('f122-copilot-input')?.value || 'Resume estado de pruebas';
      const out = document.getElementById('f122-copilot-output');
      const res = await fetch('/api/v1/continuous-quality/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actor: { actorId: 'ai-healer', role: 'AI_AGENT' }, prompt })
      });
      const json = await res.json();
      if (out) {
        out.textContent = json.status === 'ok'
          ? `${json.data.summary} (Broadcast=${json.data.broadcastEnabled}, Máx=${json.data.maxResolution})`
          : `HTTP ${res.status}: ${json.message}`;
      }
    }

    async function f122RunLab() {
      const res = await fetch('/api/v1/continuous-quality/demonstration', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });
      const json = await res.json();
      const banner = document.getElementById('f122-demo-banner');
      if (banner && json.status === 'ok') {
        banner.classList.remove('hidden');
        banner.textContent = `Quality Fase 122: ${json.data.passedCount}/${json.data.totalCount} checks aprobados · broadcastEnabled=${json.data.broadcastEnabledAtEnd} · maxResolution=${json.data.maxResolution}`;
      }
    }

"""

html = html.replace(script_anchor, js_code + script_anchor, 1)
path.write_text(html, encoding="utf-8")
shutil.copyfile("platform_showcase.html", "index.html")
print("INJECTED_FASE_122_UI_OK")
