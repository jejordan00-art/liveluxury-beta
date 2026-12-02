from pathlib import Path
import shutil

ROOT = Path(r"d:/proyectos/webcams")
ps_path = ROOT / "platform_showcase.html"
idx_path = ROOT / "index.html"
html = ps_path.read_text(encoding="utf-8")

# 1. Option in #platform-tool-select
opt_anchor = '<option value="identity-onboarding">🪪 AI Identity Verification & Secure Onboarding Center 87.0 (Fase 106)</option>'
opt_new = opt_anchor + '\n          <option value="trust-safety-ops">🛡️ AI Trust & Safety & Moderation Center 88.0 (Fase 107)</option>'
if 'value="trust-safety-ops"' not in html:
    assert opt_anchor in html, "Select option anchor missing"
    html = html.replace(opt_anchor, opt_new, 1)

# 2. Shortcut button in #view-studio
btn_anchor = """          <button id="btn-studio-shortcut-identity-onboarding" onclick="switchView('identity-onboarding'); loadIdentityOnboardingOverviewUI();" class="px-3.5 py-2 rounded-xl bg-violet-700 hover:bg-violet-600 border border-violet-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            🪪 IDENTIDAD & KYC (87.0)
          </button>"""
btn_new = btn_anchor + """
          <button id="btn-studio-shortcut-trust-safety-ops" onclick="switchView('trust-safety-ops'); loadTrustSafetyOpsOverviewUI();" class="px-3.5 py-2 rounded-xl bg-rose-700 hover:bg-rose-600 border border-rose-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            🛡️ TRUST & SAFETY (88.0)
          </button>"""
if "btn-studio-shortcut-trust-safety-ops" not in html:
    assert btn_anchor in html, "Studio shortcut anchor missing"
    html = html.replace(btn_anchor, btn_new, 1)

# 3. handlePlatformTool(viewName)
tool_anchor = """      if (viewName === 'identity-onboarding' && typeof loadIdentityOnboardingOverviewUI === 'function') {
        loadIdentityOnboardingOverviewUI();
      }"""
tool_new = tool_anchor + """
      if (viewName === 'trust-safety-ops' && typeof loadTrustSafetyOpsOverviewUI === 'function') {
        loadTrustSafetyOpsOverviewUI();
      }"""
if "viewName === 'trust-safety-ops'" not in html:
    assert tool_anchor in html, "handlePlatformTool anchor missing"
    html = html.replace(tool_anchor, tool_new, 1)

# 4. Section #view-trust-safety-ops before Fase 97 marker
sec_anchor = "    <!-- FASE 97: ROOM COMMERCE DRAWER ADAPTABLE (COMPATIBLE CON MINI-PLAYER FLOTANTE) -->"
sec_html = """    <!-- FASE 107: AI TRUST & SAFETY OPERATIONS, REAL-TIME MODERATION & INCIDENT RESPONSE CENTER 88.0 -->
    <section id="view-trust-safety-ops" class="hidden min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-6 md:p-8 overflow-x-hidden">
      <div class="max-w-7xl mx-auto space-y-6">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-slate-900/90 border border-rose-500/30 rounded-2xl p-5 shadow-xl">
          <div>
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/15 border border-rose-400/30 text-rose-300 text-xs font-semibold mb-2">
              FASE 107 • TRUST & SAFETY OPERATIONS 88.0
            </div>
            <h2 class="text-2xl md:text-3xl font-black tracking-tight text-white">Centro de Moderación en Tiempo Real y Respuesta a Incidentes</h2>
            <p class="text-xs sm:text-sm text-slate-400 mt-1">
              Cola de denuncias (10 estados), silenciamientos con expiración, bloqueos por sala/globales, anti-spam, filtros configurables, apelaciones y Copiloto 88.0.
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <select id="f107-role-select" onchange="loadTrustSafetyOpsOverviewUI()" class="px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs font-semibold text-white">
              <option value="SUPER_ADMIN">SUPER_ADMIN</option>
              <option value="ADMIN">ADMIN</option>
              <option value="MODERATOR">MODERATOR</option>
              <option value="STUDIO">STUDIO</option>
              <option value="MODEL">MODEL</option>
              <option value="VIEWER">VIEWER</option>
            </select>
            <button id="f107-btn-refresh" onclick="loadTrustSafetyOpsOverviewUI()" class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold text-white cursor-pointer">
              ↻ Actualizar
            </button>
            <button id="f107-btn-run-demo" onclick="runTrustSafetyOpsDemoUI()" class="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-bold text-white shadow cursor-pointer">
              ▶ Ejecutar Lab 28/28
            </button>
          </div>
        </div>

        <div id="f107-kpi-grid" class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div class="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
            <div class="text-xs text-slate-400">Casos Visibles / Abiertos</div>
            <div id="f107-kpi-cases" class="text-xl font-black text-white mt-1">--</div>
          </div>
          <div class="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
            <div class="text-xs text-slate-400">Sanciones Activas</div>
            <div id="f107-kpi-sanctions" class="text-xl font-black text-amber-300 mt-1">--</div>
          </div>
          <div class="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
            <div class="text-xs text-slate-400">Filtros / Restricciones NC</div>
            <div id="f107-kpi-filters" class="text-xl font-black text-rose-300 mt-1">--</div>
          </div>
          <div class="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
            <div class="text-xs text-slate-400">Gobernanza Emisión</div>
            <div id="f107-kpi-gov" class="text-xs font-bold text-emerald-300 mt-2">broadcast_enabled=false • 1080p</div>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div class="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
            <h3 class="text-base font-bold text-white">Nueva Denuncia / Incidente</h3>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input id="f107-case-target" type="text" value="viewer-abuse-demo" placeholder="ID usuario objetivo" class="px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white" />
              <select id="f107-case-category" class="px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white">
                <option value="HARASSMENT">HARASSMENT</option>
                <option value="SPAM_SCAM">SPAM_SCAM</option>
                <option value="NON_CONSENSUAL_CONTENT">NON_CONSENSUAL_CONTENT</option>
                <option value="IMPERSONATION">IMPERSONATION</option>
                <option value="UNDERAGE_SUSPECTED">UNDERAGE_SUSPECTED</option>
                <option value="EXTERNAL_PAYMENT_SOLICITATION">EXTERNAL_PAYMENT_SOLICITATION</option>
              </select>
            </div>
            <textarea id="f107-case-desc" rows="2" placeholder="Descripción del incidente..." class="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white">Reporte de acoso en chat público.</textarea>
            <div class="flex flex-wrap gap-2">
              <button id="f107-btn-create-case" onclick="createTrustSafetyCaseUI()" class="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-xs font-bold text-white cursor-pointer">
                + Registrar Denuncia
              </button>
              <button id="f107-btn-eval-chat" onclick="evaluateTrustSafetyChatUI()" class="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white cursor-pointer">
                💬 Probar Filtro Anti-Spam
              </button>
            </div>
            <div id="f107-cases-list" class="space-y-2 max-h-64 overflow-y-auto text-xs"></div>
          </div>

          <div class="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
            <h3 class="text-base font-bold text-white">Copiloto Trust & Safety 88.0 &amp; Lab 28/28</h3>
            <div class="flex flex-col sm:flex-row gap-2">
              <input id="f107-copilot-cmd" type="text" value="Priorizar casos críticos y revisar apelaciones" class="flex-1 px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white" />
              <button id="f107-btn-copilot" onclick="runTrustSafetyCopilotUI()" class="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-bold text-white cursor-pointer">
                🤖 Consultar Copiloto
              </button>
            </div>
            <pre id="f107-demo-terminal" class="bg-slate-950 border border-slate-800 rounded-xl p-3 text-[11px] leading-relaxed text-emerald-300 overflow-x-auto max-h-72 overflow-y-auto whitespace-pre-wrap break-words">Listo para ejecutar Trust & Safety 88.0...</pre>
          </div>
        </div>
      </div>
    </section>

"""
if 'id="view-trust-safety-ops"' not in html:
    assert sec_anchor in html, "Section anchor missing"
    html = html.replace(sec_anchor, sec_html + sec_anchor, 1)

# 5. JS handlers before async function runCreatorProfileDemoUI() {
js_anchor = "    async function runCreatorProfileDemoUI() {"
js_block = """    async function loadTrustSafetyOpsOverviewUI() {
      const roleEl = document.getElementById('f107-role-select');
      const role = roleEl ? roleEl.value : 'SUPER_ADMIN';
      try {
        const [ovRes, casesRes] = await Promise.all([
          fetch(`/api/v1/trust-safety-ops/overview?role=${encodeURIComponent(role)}&userId=UI-${role}`),
          fetch(`/api/v1/trust-safety-ops/cases?role=${encodeURIComponent(role)}&userId=UI-${role}`)
        ]);
        const ov = await ovRes.json();
        const cases = await casesRes.json();
        if (ov.data && ov.data.metrics) {
          const m = ov.data.metrics;
          const elCases = document.getElementById('f107-kpi-cases');
          const elSanc = document.getElementById('f107-kpi-sanctions');
          const elFlt = document.getElementById('f107-kpi-filters');
          const elGov = document.getElementById('f107-kpi-gov');
          if (elCases) elCases.textContent = `${m.totalVisibleCases} / ${m.openCases} abiertos`;
          if (elSanc) elSanc.textContent = String(m.activeSanctions);
          if (elFlt) elFlt.textContent = `${m.activeFilters} filtros / ${m.restrictedContentItems} NC`;
          if (elGov && ov.data.inheritedGovernance) {
            elGov.textContent = `broadcast_enabled=${ov.data.inheritedGovernance.broadcastEnabled} • ${ov.data.inheritedGovernance.maxResolution}`;
          }
        }
        const listEl = document.getElementById('f107-cases-list');
        if (listEl && Array.isArray(cases.data)) {
          listEl.innerHTML = cases.data.slice(0, 8).map(c =>
            `<div class="p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between gap-2">` +
            `<div><span class="font-bold text-rose-300">${c.id}</span> • <span class="text-white">${c.category}</span> <span class="text-slate-400">(${c.severity})</span></div>` +
            `<span class="px-2 py-0.5 rounded bg-slate-800 text-amber-300 font-semibold">${c.status}</span></div>`
          ).join('') || '<div class="text-slate-500">Sin casos visibles para este rol.</div>';
        }
      } catch (e) {
        const term = document.getElementById('f107-demo-terminal');
        if (term) term.textContent = `Error cargando Trust & Safety: ${e.message}`;
      }
    }

    async function createTrustSafetyCaseUI() {
      const role = document.getElementById('f107-role-select')?.value || 'VIEWER';
      const targetUserId = document.getElementById('f107-case-target')?.value || 'viewer-abuse';
      const category = document.getElementById('f107-case-category')?.value || 'HARASSMENT';
      const description = document.getElementById('f107-case-desc')?.value || 'Reporte UI';
      const res = await fetch('/api/v1/trust-safety-ops/cases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actor: { userId: `UI-${role}`, role }, targetUserId, category, description })
      });
      const json = await res.json();
      const term = document.getElementById('f107-demo-terminal');
      if (term) term.textContent = JSON.stringify(json, null, 2);
      await loadTrustSafetyOpsOverviewUI();
    }

    async function evaluateTrustSafetyChatUI() {
      const role = document.getElementById('f107-role-select')?.value || 'VIEWER';
      const res = await fetch('/api/v1/trust-safety-ops/chat/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sender: { userId: `UI-${role}`, role }, roomId: 'room-demo-ui', content: 'cashapp me ahora' })
      });
      const json = await res.json();
      const term = document.getElementById('f107-demo-terminal');
      if (term) term.textContent = JSON.stringify(json, null, 2);
    }

    async function runTrustSafetyCopilotUI() {
      const role = document.getElementById('f107-role-select')?.value || 'SUPER_ADMIN';
      const command = document.getElementById('f107-copilot-cmd')?.value || 'Priorizar casos críticos';
      const res = await fetch('/api/v1/trust-safety-ops/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actor: { userId: `UI-${role}`, role }, command })
      });
      const json = await res.json();
      const term = document.getElementById('f107-demo-terminal');
      if (term) term.textContent = JSON.stringify(json, null, 2);
    }

    async function runTrustSafetyOpsDemoUI() {
      const term = document.getElementById('f107-demo-terminal');
      if (term) term.textContent = 'Ejecutando laboratorio 28/28 de Fase 107...';
      const res = await fetch('/api/v1/trust-safety-ops/demonstration', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });
      const json = await res.json();
      if (term) term.textContent = JSON.stringify(json.data || json, null, 2);
      await loadTrustSafetyOpsOverviewUI();
    }

"""
if "function loadTrustSafetyOpsOverviewUI" not in html:
    assert js_anchor in html, "JS anchor missing"
    html = html.replace(js_anchor, js_block + js_anchor, 1)

ps_path.write_text(html, encoding="utf-8")
shutil.copyfile(ps_path, idx_path)
print("INJECT_FASE_107_UI_OK")
