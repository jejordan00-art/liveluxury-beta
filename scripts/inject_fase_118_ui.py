from pathlib import Path
import shutil

path = Path("platform_showcase.html")
html = path.read_text(encoding="utf-8")

opt_anchor = '<option value="support-center">🎧 Enterprise Support, Helpdesk &amp; Incident Resolution 98.0 (Fase 117)</option>'
opt_new = opt_anchor + '\n          <option value="security-qa">🛡️ Complete Security, Performance &amp; QA Center 99.0 (Fase 118)</option>'
assert opt_anchor in html, "Select option anchor missing"
html = html.replace(opt_anchor, opt_new, 1)

btn_anchor = """          <button id="btn-studio-shortcut-support-center" onclick="switchView('support-center'); loadSupportCenterOverviewUI();" class="px-3.5 py-2 rounded-xl bg-violet-700 hover:bg-violet-600 border border-indigo-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            🎧 Support 98.0
          </button>"""
btn_new = btn_anchor + """
          <button id="btn-studio-shortcut-security-qa" onclick="switchView('security-qa'); loadSecurityQaOverviewUI();" class="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 border border-emerald-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            🛡️ Security QA 99.0
          </button>"""
assert btn_anchor in html, "Studio shortcut anchor missing"
html = html.replace(btn_anchor, btn_new, 1)

tool_anchor = """      if (viewName === 'support-center' && typeof loadSupportCenterOverviewUI === 'function') {
        loadSupportCenterOverviewUI();
      }"""
tool_new = tool_anchor + """
      if (viewName === 'security-qa' && typeof loadSecurityQaOverviewUI === 'function') {
        loadSecurityQaOverviewUI();
      }"""
assert tool_anchor in html, "handlePlatformTool anchor missing"
html = html.replace(tool_anchor, tool_new, 1)

sec_anchor = "    <!-- FASE 97: ROOM COMMERCE DRAWER ADAPTABLE (COMPATIBLE CON MINI-PLAYER FLOTANTE) -->"
sec_html = """    <!-- FASE 118: COMPLETE SECURITY, PERFORMANCE & AUTOMATED QA CENTER 99.0 -->
    <section id="view-security-qa" class="hidden min-h-screen text-slate-100 p-4 sm:p-6 md:p-8 overflow-x-hidden" style="background: var(--ds-bg-graphite, #0b0d13);">
      <div class="max-w-7xl mx-auto space-y-6">
        <div class="rounded-2xl border border-emerald-500/30 bg-gradient-to-r from-[#121626] via-[#15202b] to-[#121626] p-5 sm:p-6 shadow-2xl">
          <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-semibold mb-2">
                <span>FASE 118 · 99.0</span>
                <span>·</span>
                <span id="f118-broadcast-badge">Broadcast: DESHABILITADO · Máx 1920x1080</span>
              </div>
              <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">Security, Vulnerability &amp; Automated QA Center 99.0</h1>
              <p class="text-slate-300 text-sm mt-1">Registro real de hallazgos, métricas medidas de rendimiento, regresiones integradas y dictamen de preparación.</p>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <span id="f118-prod-badge" class="px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-400/30 text-amber-200 text-xs font-bold">NOT READY FOR PRODUCTION (BLOCKED)</span>
              <button id="f118-btn-run-demo" onclick="f118RunLab()" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow cursor-pointer transition">
                Ejecutar Lab Seguridad 12/12
              </button>
            </div>
          </div>
          <div id="f118-demo-banner" class="hidden mt-4 rounded-xl border border-emerald-500/30 bg-emerald-950/30 p-3 text-xs text-emerald-200"></div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div class="rounded-2xl border border-slate-800 bg-[#121622] p-5 space-y-3">
            <h2 class="text-base font-bold text-white">Registro Real de Vulnerabilidades y Hallazgos</h2>
            <div id="f118-vuln-list" class="space-y-2 text-xs"></div>
          </div>
          <div class="rounded-2xl border border-slate-800 bg-[#121622] p-5 space-y-3">
            <h2 class="text-base font-bold text-white">Rendimiento Medido &amp; Copiloto 99.0</h2>
            <div id="f118-perf-box" class="rounded-xl bg-slate-900/70 border border-slate-800 p-3 text-xs text-slate-300">Midiendo...</div>
            <div class="flex gap-2">
              <input id="f118-copilot-input" type="text" placeholder="Consultar seguridad o probar rechazo de manipulación..." class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white" />
              <button id="f118-btn-copilot" onclick="f118AskCopilot()" class="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-emerald-500/40 text-xs font-semibold text-emerald-200 cursor-pointer shrink-0">Consultar</button>
            </div>
            <div id="f118-copilot-output" class="rounded-xl bg-slate-950/70 border border-slate-800 p-3 text-xs text-slate-300">Copiloto 99.0 listo.</div>
          </div>
        </div>
      </div>
    </section>

"""
assert sec_anchor in html, "Section anchor missing"
html = html.replace(sec_anchor, sec_html + sec_anchor, 1)

script_anchor = "    async function loadSupportCenterOverviewUI() {"
assert script_anchor in html, "Script anchor missing"

js_code = """    async function loadSecurityQaOverviewUI() {
      const res = await fetch('/api/v1/security-qa/overview?role=SUPER_ADMIN&userId=sa-118');
      const json = await res.json();
      if (json.status === 'ok' && json.data) {
        const badge = document.getElementById('f118-broadcast-badge');
        if (badge) {
          const b = json.data.broadcastPolicy?.broadcastEnabled ? 'HABILITADO' : 'DESHABILITADO';
          badge.textContent = `Broadcast: ${b} · Máx ${json.data.maxResolution || '1920x1080'}`;
        }
        const vEl = document.getElementById('f118-vuln-list');
        if (vEl) {
          vEl.innerHTML = (json.data.vulnerabilities || []).map((v) => `
            <div class="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
              <div class="flex items-center justify-between gap-2">
                <span class="font-bold text-white">${v.vulnId} · ${v.title}</span>
                <span class="px-2 py-0.5 rounded bg-slate-800 text-emerald-300 text-[10px]">${v.status}</span>
              </div>
              <div class="text-slate-400 mt-1">${v.module} (${v.severity}) — ${v.remediation}</div>
            </div>
          `).join('');
        }
        const pEl = document.getElementById('f118-perf-box');
        if (pEl && json.data.performance) {
          const p = json.data.performance;
          pEl.textContent = `30 búsquedas Discovery: ${p.discovery30SearchesMs} ms (avg ${p.avgDiscoveryMs} ms) · 30 consultas KB: ${p.supportKb30QueriesMs} ms (avg ${p.avgKbMs} ms) · Métricas reales (${p.measuredAt})`;
        }
      }
    }

    async function f118AskCopilot() {
      const prompt = document.getElementById('f118-copilot-input')?.value || 'Resume los hallazgos reales';
      const out = document.getElementById('f118-copilot-output');
      const res = await fetch('/api/v1/security-qa/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actor: { actorId: 'viewer-1', role: 'VIEWER' }, prompt })
      });
      const json = await res.json();
      if (out) {
        out.textContent = json.status === 'ok'
          ? `${json.data.summary} (Broadcast=${json.data.broadcastEnabled}, Máx=${json.data.maxResolution})`
          : `HTTP ${res.status}: ${json.message}`;
      }
    }

    async function f118RunLab() {
      const res = await fetch('/api/v1/security-qa/demonstration', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });
      const json = await res.json();
      const banner = document.getElementById('f118-demo-banner');
      if (banner && json.status === 'ok') {
        banner.classList.remove('hidden');
        banner.textContent = `Lab Seguridad Fase 118: ${json.data.passedCount}/${json.data.totalCount} checks aprobados · broadcastEnabled=${json.data.broadcastEnabledAtEnd} · maxResolution=${json.data.maxResolution}`;
      }
    }

"""

html = html.replace(script_anchor, js_code + script_anchor, 1)
path.write_text(html, encoding="utf-8")
shutil.copyfile("platform_showcase.html", "index.html")
print("INJECTED_FASE_118_UI_OK")
