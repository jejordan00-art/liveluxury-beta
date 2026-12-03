from pathlib import Path
import shutil

path = Path("platform_showcase.html")
html = path.read_text(encoding="utf-8")

opt_anchor = '<option value="full-integration">🧩 Full System Integration &amp; 6-Role Acceptance 100.0 (Fase 119)</option>'
opt_new = opt_anchor + '\n          <option value="launch-center">🚀 Production Readiness &amp; Controlled Launch 101.0 (Fase 120)</option>'
assert opt_anchor in html, "Select option anchor missing"
html = html.replace(opt_anchor, opt_new, 1)

btn_anchor = """          <button id="btn-studio-shortcut-full-integration" onclick="switchView('full-integration'); loadFullIntegrationOverviewUI();" class="px-3.5 py-2 rounded-xl bg-sky-700 hover:bg-sky-600 border border-sky-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            🧩 Integration 100.0
          </button>"""
btn_new = btn_anchor + """
          <button id="btn-studio-shortcut-launch-center" onclick="switchView('launch-center'); loadLaunchCenterOverviewUI();" class="px-3.5 py-2 rounded-xl bg-amber-700 hover:bg-amber-600 border border-amber-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            🚀 Launch 101.0
          </button>"""
assert btn_anchor in html, "Studio shortcut anchor missing"
html = html.replace(btn_anchor, btn_new, 1)

tool_anchor = """      if (viewName === 'full-integration' && typeof loadFullIntegrationOverviewUI === 'function') {
        loadFullIntegrationOverviewUI();
      }"""
tool_new = tool_anchor + """
      if (viewName === 'launch-center' && typeof loadLaunchCenterOverviewUI === 'function') {
        loadLaunchCenterOverviewUI();
      }"""
assert tool_anchor in html, "handlePlatformTool anchor missing"
html = html.replace(tool_anchor, tool_new, 1)

sec_anchor = "    <!-- FASE 97: ROOM COMMERCE DRAWER ADAPTABLE (COMPATIBLE CON MINI-PLAYER FLOTANTE) -->"
sec_html = """    <!-- FASE 120: PRODUCTION READINESS & CONTROLLED LAUNCH CENTER 101.0 -->
    <section id="view-launch-center" class="hidden min-h-screen text-slate-100 p-4 sm:p-6 md:p-8 overflow-x-hidden" style="background: var(--ds-bg-graphite, #0b0d13);">
      <div class="max-w-7xl mx-auto space-y-6">
        <div class="rounded-2xl border border-amber-500/30 bg-gradient-to-r from-[#121626] via-[#211a26] to-[#121626] p-5 sm:p-6 shadow-2xl">
          <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-xs font-semibold mb-2">
                <span>FASE 120 · 101.0</span>
                <span>·</span>
                <span id="f120-broadcast-badge">Broadcast: DESHABILITADO · Máx 1920x1080</span>
              </div>
              <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">Production Readiness &amp; Controlled Launch 101.0</h1>
              <p class="text-slate-300 text-sm mt-1">Gate Go/No-Go basado en evidencia, respaldo aislado SHA-256, bloqueadores reales y copiloto de lanzamiento.</p>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <span id="f120-gate-badge" class="px-3 py-1.5 rounded-xl bg-rose-500/15 border border-rose-400/30 text-rose-200 text-xs font-bold">COMERCIAL: BLOCKED | STAGING: READY FOR LIMITED PILOT</span>
              <button id="f120-btn-run-demo" onclick="f120RunReadiness()" class="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold shadow cursor-pointer transition">
                Ejecutar Gate 8/8
              </button>
            </div>
          </div>
          <div id="f120-demo-banner" class="hidden mt-4 rounded-xl border border-emerald-500/30 bg-emerald-950/30 p-3 text-xs text-emerald-200"></div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div class="rounded-2xl border border-slate-800 bg-[#121622] p-5 space-y-3">
            <h2 class="text-base font-bold text-white">Bloqueadores Reales para Producción Comercial</h2>
            <div id="f120-blockers-list" class="space-y-2 text-xs"></div>
          </div>
          <div class="rounded-2xl border border-slate-800 bg-[#121622] p-5 space-y-3">
            <h2 class="text-base font-bold text-white">Backup Drill &amp; Copiloto 101.0</h2>
            <div id="f120-backup-box" class="rounded-xl bg-slate-900/70 border border-slate-800 p-3 text-xs text-slate-300">Verificando...</div>
            <div class="flex gap-2">
              <input id="f120-copilot-input" type="text" placeholder="Consultar Go/No-Go o probar rechazo de forzar lanzamiento..." class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white" />
              <button id="f120-btn-copilot" onclick="f120AskCopilot()" class="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-amber-500/40 text-xs font-semibold text-amber-200 cursor-pointer shrink-0">Consultar</button>
            </div>
            <div id="f120-copilot-output" class="rounded-xl bg-slate-950/70 border border-slate-800 p-3 text-xs text-slate-300">Copiloto 101.0 listo.</div>
          </div>
        </div>
      </div>
    </section>

"""
assert sec_anchor in html, "Section anchor missing"
html = html.replace(sec_anchor, sec_html + sec_anchor, 1)

script_anchor = "    async function loadFullIntegrationOverviewUI() {"
assert script_anchor in html, "Script anchor missing"

js_code = """    async function loadLaunchCenterOverviewUI() {
      const res = await fetch('/api/v1/launch-center/overview?role=SUPER_ADMIN&userId=sa-120');
      const json = await res.json();
      if (json.status === 'ok' && json.data) {
        const g = json.data.goNoGo;
        const badge = document.getElementById('f120-broadcast-badge');
        if (badge && g) {
          const b = g.broadcastEnabled ? 'HABILITADO' : 'DESHABILITADO';
          badge.textContent = `Broadcast: ${b} · Máx ${g.maxResolution || '1920x1080'}`;
        }
        const gateEl = document.getElementById('f120-gate-badge');
        if (gateEl && g) {
          gateEl.textContent = `COMERCIAL: ${g.commercialLaunchStatus} | STAGING: ${g.stagingPilotStatus}`;
        }
        const bList = document.getElementById('f120-blockers-list');
        if (bList && g) {
          bList.innerHTML = (g.blockers || []).map((b) => `
            <div class="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
              <div class="flex items-center justify-between gap-2">
                <span class="font-bold text-white">${b.blockerId} · ${b.area}</span>
                <span class="px-2 py-0.5 rounded bg-rose-500/20 text-rose-200 text-[10px]">${b.severity}</span>
              </div>
              <div class="text-slate-400 mt-1">${b.reason}</div>
            </div>
          `).join('');
        }
        const bkBox = document.getElementById('f120-backup-box');
        if (bkBox && json.data.backupDrill) {
          const d = json.data.backupDrill;
          bkBox.textContent = `Drill aislado: checksumMatched=${d.checksumMatched} · SHA-256=${d.backupSha256.slice(0, 16)}... · productionDataTouched=${d.productionDataTouched}`;
        }
      }
    }

    async function f120AskCopilot() {
      const prompt = document.getElementById('f120-copilot-input')?.value || 'Resume estado Go/No-Go';
      const out = document.getElementById('f120-copilot-output');
      const res = await fetch('/api/v1/launch-center/copilot', {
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

    async function f120RunReadiness() {
      const res = await fetch('/api/v1/launch-center/demonstration', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });
      const json = await res.json();
      const banner = document.getElementById('f120-demo-banner');
      if (banner && json.status === 'ok') {
        banner.classList.remove('hidden');
        banner.textContent = `Gate Fase 120: ${json.data.passedCount}/${json.data.totalCount} checks aprobados · Comercial=${json.data.commercialLaunchStatus} · broadcastEnabled=${json.data.broadcastEnabledAtEnd} · maxResolution=${json.data.maxResolution}`;
      }
    }

"""

html = html.replace(script_anchor, js_code + script_anchor, 1)
path.write_text(html, encoding="utf-8")
shutil.copyfile("platform_showcase.html", "index.html")
print("INJECTED_FASE_120_UI_OK")
