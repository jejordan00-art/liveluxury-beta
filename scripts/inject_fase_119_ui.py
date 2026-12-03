from pathlib import Path
import shutil

path = Path("platform_showcase.html")
html = path.read_text(encoding="utf-8")

opt_anchor = '<option value="security-qa">🛡️ Complete Security, Performance &amp; QA Center 99.0 (Fase 118)</option>'
opt_new = opt_anchor + '\n          <option value="full-integration">🧩 Full System Integration &amp; 6-Role Acceptance 100.0 (Fase 119)</option>'
assert opt_anchor in html, "Select option anchor missing"
html = html.replace(opt_anchor, opt_new, 1)

btn_anchor = """          <button id="btn-studio-shortcut-security-qa" onclick="switchView('security-qa'); loadSecurityQaOverviewUI();" class="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 border border-emerald-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            🛡️ Security QA 99.0
          </button>"""
btn_new = btn_anchor + """
          <button id="btn-studio-shortcut-full-integration" onclick="switchView('full-integration'); loadFullIntegrationOverviewUI();" class="px-3.5 py-2 rounded-xl bg-sky-700 hover:bg-sky-600 border border-sky-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            🧩 Integration 100.0
          </button>"""
assert btn_anchor in html, "Studio shortcut anchor missing"
html = html.replace(btn_anchor, btn_new, 1)

tool_anchor = """      if (viewName === 'security-qa' && typeof loadSecurityQaOverviewUI === 'function') {
        loadSecurityQaOverviewUI();
      }"""
tool_new = tool_anchor + """
      if (viewName === 'full-integration' && typeof loadFullIntegrationOverviewUI === 'function') {
        loadFullIntegrationOverviewUI();
      }"""
assert tool_anchor in html, "handlePlatformTool anchor missing"
html = html.replace(tool_anchor, tool_new, 1)

sec_anchor = "    <!-- FASE 97: ROOM COMMERCE DRAWER ADAPTABLE (COMPATIBLE CON MINI-PLAYER FLOTANTE) -->"
sec_html = """    <!-- FASE 119: FULL SYSTEM INTEGRATION & SIX-ROLE ACCEPTANCE CENTER 100.0 -->
    <section id="view-full-integration" class="hidden min-h-screen text-slate-100 p-4 sm:p-6 md:p-8 overflow-x-hidden" style="background: var(--ds-bg-graphite, #0b0d13);">
      <div class="max-w-7xl mx-auto space-y-6">
        <div class="rounded-2xl border border-sky-500/30 bg-gradient-to-r from-[#121626] via-[#132033] to-[#121626] p-5 sm:p-6 shadow-2xl">
          <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/15 border border-sky-400/30 text-sky-300 text-xs font-semibold mb-2">
                <span>FASE 119 · 100.0</span>
                <span>·</span>
                <span id="f119-broadcast-badge">Broadcast: DESHABILITADO · Máx 1920x1080</span>
              </div>
              <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">Full System Integration &amp; 6-Role Acceptance 100.0</h1>
              <p class="text-slate-300 text-sm mt-1">Validación E2E de 12 flujos inter-módulo, aceptación de 6 roles, paridad financiera sandbox y preparación para Fase 120.</p>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <span id="f119-readiness-badge" class="px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-400/30 text-amber-200 text-xs font-bold">READY_FOR_FASE_120_FINAL_CLOSURE</span>
              <button id="f119-btn-run-demo" onclick="f119RunAcceptance()" class="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold shadow cursor-pointer transition">
                Ejecutar Aceptación 12/12
              </button>
            </div>
          </div>
          <div id="f119-demo-banner" class="hidden mt-4 rounded-xl border border-emerald-500/30 bg-emerald-950/30 p-3 text-xs text-emerald-200"></div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div class="rounded-2xl border border-slate-800 bg-[#121622] p-5 space-y-3">
            <h2 class="text-base font-bold text-white">Motores Conectados (Fases 110–118)</h2>
            <div id="f119-engines-list" class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs"></div>
          </div>
          <div class="rounded-2xl border border-slate-800 bg-[#121622] p-5 space-y-3">
            <h2 class="text-base font-bold text-white">Copiloto de Integración 100.0</h2>
            <div class="flex gap-2">
              <input id="f119-copilot-input" type="text" placeholder="Consultar estado o probar bloqueo de dinero real/4K..." class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white" />
              <button id="f119-btn-copilot" onclick="f119AskCopilot()" class="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-sky-500/40 text-xs font-semibold text-sky-200 cursor-pointer shrink-0">Consultar</button>
            </div>
            <div id="f119-copilot-output" class="rounded-xl bg-slate-950/70 border border-slate-800 p-3 text-xs text-slate-300">Copiloto 100.0 listo.</div>
          </div>
        </div>
      </div>
    </section>

"""
assert sec_anchor in html, "Section anchor missing"
html = html.replace(sec_anchor, sec_html + sec_anchor, 1)

script_anchor = "    async function loadSecurityQaOverviewUI() {"
assert script_anchor in html, "Script anchor missing"

js_code = """    async function loadFullIntegrationOverviewUI() {
      const res = await fetch('/api/v1/full-integration/overview?role=SUPER_ADMIN&userId=sa-119');
      const json = await res.json();
      if (json.status === 'ok' && json.data) {
        const badge = document.getElementById('f119-broadcast-badge');
        if (badge) {
          const b = json.data.broadcastPolicy?.broadcastEnabled ? 'HABILITADO' : 'DESHABILITADO';
          badge.textContent = `Broadcast: ${b} · Máx ${json.data.maxResolution || '1920x1080'}`;
        }
        const el = document.getElementById('f119-engines-list');
        if (el) {
          el.innerHTML = (json.data.connectedEngines || []).map((name) => `
            <div class="rounded-xl border border-slate-800 bg-slate-900/70 p-2.5 text-slate-200">✓ ${name}</div>
          `).join('');
        }
      }
    }

    async function f119AskCopilot() {
      const prompt = document.getElementById('f119-copilot-input')?.value || 'Resume estado de integración';
      const out = document.getElementById('f119-copilot-output');
      const res = await fetch('/api/v1/full-integration/copilot', {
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

    async function f119RunAcceptance() {
      const res = await fetch('/api/v1/full-integration/demonstration', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });
      const json = await res.json();
      const banner = document.getElementById('f119-demo-banner');
      if (banner && json.status === 'ok') {
        banner.classList.remove('hidden');
        banner.textContent = `Aceptación Fase 119: ${json.data.passedCount}/${json.data.totalCount} flujos aprobados · broadcastEnabled=${json.data.broadcastEnabledAtEnd} · maxResolution=${json.data.maxResolution}`;
      }
    }

"""

html = html.replace(script_anchor, js_code + script_anchor, 1)
path.write_text(html, encoding="utf-8")
shutil.copyfile("platform_showcase.html", "index.html")
print("INJECTED_FASE_119_UI_OK")
