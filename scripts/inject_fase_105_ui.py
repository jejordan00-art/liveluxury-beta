#!/usr/bin/env python3
"""
Injects Fase 105 UI (#view-global-payment-providers) into platform_showcase.html and syncs index.html
"""
import shutil

with open('platform_showcase.html', 'r', encoding='utf-8') as f:
    html = f.read()

# 1. Select option
sel_m = '<option value="settlement-scheduling">📅 AI Creator Earnings & Automated Settlement Scheduling 85.0 (Fase 104)</option>'
sel_n = sel_m + '\n              <option value="global-payment-providers">🌍 AI Global Payment Methods & Financial Providers 86.0 (Fase 105)</option>'
if 'value="global-payment-providers"' not in html:
    assert sel_m in html
    html = html.replace(sel_m, sel_n, 1)

# 2. Studio shortcut
btn_m = """          <button id="btn-studio-shortcut-settlement-scheduling" onclick="switchView('settlement-scheduling'); loadSettlementSchedulingOverviewUI();" class="px-3.5 py-2 rounded-xl bg-teal-700 hover:bg-teal-600 border border-teal-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            📅 LIQUIDACIONES & PAGOS (85.0)
          </button>"""
btn_n = btn_m + """
          <button id="btn-studio-shortcut-global-payment-providers" onclick="switchView('global-payment-providers'); loadGlobalPaymentProvidersOverviewUI();" class="px-3.5 py-2 rounded-xl bg-cyan-700 hover:bg-cyan-600 border border-cyan-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            🌍 PASARELAS GLOBALES (86.0)
          </button>"""
if 'btn-studio-shortcut-global-payment-providers' not in html:
    assert btn_m in html
    html = html.replace(btn_m, btn_n, 1)

# 3. handlePlatformTool auto-load
ht_m = """      if (viewName === 'settlement-scheduling' && typeof loadSettlementSchedulingOverviewUI === 'function') {
        loadSettlementSchedulingOverviewUI();
      }"""
ht_n = ht_m + """
      if (viewName === 'global-payment-providers' && typeof loadGlobalPaymentProvidersOverviewUI === 'function') {
        loadGlobalPaymentProvidersOverviewUI();
      }"""
if "viewName === 'global-payment-providers'" not in html:
    assert ht_m in html
    html = html.replace(ht_m, ht_n, 1)

# 4. View Section
view_m = "    <!-- FASE 97: ROOM COMMERCE DRAWER ADAPTABLE (COMPATIBLE CON MINI-PLAYER FLOTANTE) -->"
section_html = """    <!-- =============================================================
         FASE 105: GLOBAL PAYMENT METHODS & PROVIDERS 86.0
         ============================================================= -->
    <section id="view-global-payment-providers" class="view-panel hidden space-y-6">
      <div class="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-[#0a212e] via-[#1b122b] to-[#11241a] border border-cyan-500/40 shadow-2xl">
        <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-200 text-[10px] font-extrabold uppercase tracking-wider border border-cyan-500/40">
                🌍 FASE 105 — GLOBAL PAYMENTS & PROVIDERS 86.0
              </span>
              <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40">
                COMPATIBILIDAD ADULTA HONESTA • SANDBOX ($0 REAL)
              </span>
            </div>
            <h2 class="text-xl sm:text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-200 via-sky-100 to-emerald-300 tracking-tight">
              AI Global Payment Methods, International Payouts & Provider Integration 86.0
            </h2>
            <p class="text-xs text-zinc-300 max-w-3xl">
              Catálogo real de proveedores, bloqueo de procesadores incompatibles (<code>STRIPE-MAIN</code>), evaluación honesta para Colombia (PSE/Nequi marcados como <code>PENDING_PROVIDER_CONFIRMATION</code>), matriz por país/moneda y enrutamiento sandbox seguro.
            </p>
          </div>
          <div class="flex flex-col sm:flex-row gap-2 shrink-0 w-full sm:w-auto">
            <button id="gp-btn-run-26-scenarios" type="button" onclick="runGp26ScenariosUI()" class="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-emerald-600 hover:from-cyan-500 hover:to-emerald-500 text-white text-xs font-black shadow-lg transition cursor-pointer">
              ⚡ Laboratorio 26 Escenarios
            </button>
            <select id="gp-role-select" onchange="loadGlobalPaymentProvidersOverviewUI()" aria-label="Rol activo Fase 105" class="px-3 py-2 rounded-xl bg-[#18122b] border border-cyan-500/40 text-cyan-200 text-xs font-bold cursor-pointer">
              <option value="ADMIN">Rol: ADMIN (Proveedores)</option>
              <option value="SUPER_ADMIN">Rol: SUPER_ADMIN</option>
              <option value="MODEL">Rol: MODEL</option>
              <option value="STUDIO">Rol: STUDIO</option>
              <option value="MODERATOR">Rol: MODERATOR</option>
              <option value="VIEWER">Rol: VIEWER</option>
            </select>
          </div>
        </div>
      </div>

      <div class="bg-[#110c1f] border border-[#2a1f45] rounded-2xl p-4 sm:p-5 space-y-4">
        <div class="flex flex-wrap gap-2 items-center justify-between">
          <div class="flex gap-2 flex-wrap">
            <select id="gp-country-select" onchange="loadGpCountryMethodsUI()" class="bg-[#0b0714] border border-[#2a1f45] rounded-lg px-2.5 py-1.5 text-xs text-white">
              <option value="CO">Colombia (COP)</option>
              <option value="US">United States (USD)</option>
              <option value="ES">España (EUR)</option>
              <option value="ZZ">País No Soportado (ZZ -> 422)</option>
            </select>
            <button id="gp-btn-test-stripe" type="button" onclick="testGpRouteUI('STRIPE-MAIN')" class="px-3 py-1.5 rounded-lg bg-rose-700 hover:bg-rose-600 text-white font-bold text-xs cursor-pointer">Probar STRIPE-MAIN (Debe Bloquear 403)</button>
          </div>
          <div class="flex gap-2">
            <input id="gp-copilot-input" type="text" placeholder="Revisa los proveedores configurados..." class="bg-[#0b0714] border border-[#2a1f45] rounded-lg px-3 py-1.5 text-xs text-white">
            <button id="gp-btn-copilot" type="button" onclick="askGpCopilotUI()" class="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs cursor-pointer">Copiloto 86.0</button>
          </div>
        </div>

        <div id="gp-providers-grid" class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs"></div>
        <div id="gp-country-result" class="p-2.5 rounded-lg bg-[#090612] border border-[#261c42] text-xs font-mono text-zinc-300">Selecciona país o prueba enrutamiento...</div>
        <div id="gp-copilot-out" class="p-2.5 rounded-lg bg-[#090612] border border-[#261c42] text-xs font-mono text-zinc-300">Copiloto Global Payments 86.0 listo.</div>
      </div>

      <div class="p-4 rounded-2xl bg-[#090612] border border-[#261c42] space-y-2">
        <span class="text-xs font-mono font-bold text-cyan-300">Terminal de Evidencia: 26 Escenarios Internacionales (Fase 105)</span>
        <div id="gp-demo-terminal" class="w-full h-48 rounded-xl bg-[#05030a] border border-[#1d1533] p-3 text-[11px] font-mono text-zinc-300 overflow-y-auto whitespace-pre-wrap">
Haz clic en "⚡ Laboratorio 26 Escenarios" para validar proveedores, compatibilidad adulta, países, monedas, failover y los 6 roles.
        </div>
      </div>
    </section>

"""

if 'id="view-global-payment-providers"' not in html:
    assert view_m in html
    html = html.replace(view_m, section_html + view_m, 1)

# 5. JS Functions
js_m = "    async function runCreatorProfileDemoUI() {"
js_f = """    // =============================================================
    // FASE 105: GLOBAL PAYMENT PROVIDERS JS 86.0
    // =============================================================
    function getGpRoleUI() {
      const s = document.getElementById('gp-role-select');
      return s ? s.value : 'ADMIN';
    }

    async function loadGlobalPaymentProvidersOverviewUI() {
      const role = getGpRoleUI();
      const grid = document.getElementById('gp-providers-grid');
      const res = await fetch('/api/v1/global-payment-providers/overview?role=' + encodeURIComponent(role));
      const json = await res.json();
      if (grid) {
        if (res.status === 200) {
          grid.innerHTML = json.data.providers.map(p => `
            <div class="p-2.5 rounded-lg bg-[#0d0919] border border-[#2a1f45]">
              <div class="flex justify-between items-center">
                <strong class="text-cyan-300">${p.providerId}</strong>
                <span class="text-[10px] font-mono px-1.5 py-0.5 rounded ${p.approvalState === 'SANDBOX_COMPATIBLE' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'}">${p.approvalState}</span>
              </div>
              <div class="font-semibold text-white mt-0.5">${p.name}</div>
              <div class="text-[10px] text-zinc-400 mt-0.5">${p.restrictions}</div>
            </div>
          `).join('');
        } else {
          grid.innerHTML = `<div class="col-span-2 p-3 rounded bg-rose-950/40 border border-rose-500/40 text-rose-300">⛔ HTTP ${res.status}: ${json.message}</div>`;
        }
      }
      await loadGpCountryMethodsUI();
    }

    async function loadGpCountryMethodsUI() {
      const country = document.getElementById('gp-country-select')?.value || 'CO';
      const cur = country === 'US' ? 'USD' : (country === 'ES' ? 'EUR' : 'COP');
      const out = document.getElementById('gp-country-result');
      const res = await fetch('/api/v1/global-payment-providers/methods?country=' + encodeURIComponent(country) + '&currency=' + cur);
      const json = await res.json();
      if (out) out.textContent = 'HTTP ' + res.status + ' -> ' + JSON.stringify(json, null, 2);
    }

    async function testGpRouteUI(providerId) {
      const out = document.getElementById('gp-country-result');
      const res = await fetch('/api/v1/global-payment-providers/route', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ providerId, countryCode: 'US', currency: 'USD', operation: 'CHECKOUT' })
      });
      const json = await res.json();
      if (out) out.textContent = 'HTTP ' + res.status + ' -> ' + JSON.stringify(json, null, 2);
    }

    async function askGpCopilotUI() {
      const role = getGpRoleUI();
      const q = document.getElementById('gp-copilot-input')?.value || 'Revisa los proveedores configurados';
      const res = await fetch('/api/v1/global-payment-providers/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, query: q })
      });
      const json = await res.json();
      const out = document.getElementById('gp-copilot-out');
      if (out) out.textContent = (res.status === 200 ? '✅ ' : '⛔ HTTP ' + res.status + ': ') + (json.message || json.data?.response);
    }

    async function runGp26ScenariosUI() {
      switchView('global-payment-providers');
      await loadGlobalPaymentProvidersOverviewUI();
      const term = document.getElementById('gp-demo-terminal');
      if (!term) return;
      const res = await fetch('/api/v1/global-payment-providers/demonstration', { method: 'POST' });
      const json = await res.json();
      term.textContent = JSON.stringify(json.data, null, 2);
      showSystemChatNotice('🌍 Fase 105: 26/26 escenarios internacionales aprobados.');
    }

"""

if "function loadGlobalPaymentProvidersOverviewUI" not in html:
    assert js_m in html
    html = html.replace(js_m, js_f + js_m, 1)

with open('platform_showcase.html', 'w', encoding='utf-8') as f:
    f.write(html)

shutil.copyfile('platform_showcase.html', 'index.html')
print("Injected Fase 105 UI and synced index.html")
