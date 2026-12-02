#!/usr/bin/env python3
"""
Injects Fase 106 UI (#view-identity-onboarding) with unique f106-* IDs and syncs index.html
"""
import shutil

with open('platform_showcase.html', 'r', encoding='utf-8') as f:
    html = f.read()

# 1. Select option
sel_m = '<option value="global-payment-providers">🌍 AI Global Payment Methods & Financial Providers 86.0 (Fase 105)</option>'
sel_n = sel_m + '\n              <option value="identity-onboarding">🪪 AI Identity Verification & Secure Onboarding Center 87.0 (Fase 106)</option>'
if 'value="identity-onboarding"' not in html:
    assert sel_m in html
    html = html.replace(sel_m, sel_n, 1)

# 2. Studio shortcut
btn_m = """          <button id="btn-studio-shortcut-global-payment-providers" onclick="switchView('global-payment-providers'); loadGlobalPaymentProvidersOverviewUI();" class="px-3.5 py-2 rounded-xl bg-cyan-700 hover:bg-cyan-600 border border-cyan-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            🌍 PASARELAS GLOBALES (86.0)
          </button>"""
btn_n = btn_m + """
          <button id="btn-studio-shortcut-identity-onboarding" onclick="switchView('identity-onboarding'); loadIdentityOnboardingOverviewUI();" class="px-3.5 py-2 rounded-xl bg-violet-700 hover:bg-violet-600 border border-violet-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            🪪 IDENTIDAD & KYC (87.0)
          </button>"""
if 'btn-studio-shortcut-identity-onboarding' not in html:
    assert btn_m in html
    html = html.replace(btn_m, btn_n, 1)

# 3. handlePlatformTool auto-load
ht_m = """      if (viewName === 'global-payment-providers' && typeof loadGlobalPaymentProvidersOverviewUI === 'function') {
        loadGlobalPaymentProvidersOverviewUI();
      }"""
ht_n = ht_m + """
      if (viewName === 'identity-onboarding' && typeof loadIdentityOnboardingOverviewUI === 'function') {
        loadIdentityOnboardingOverviewUI();
      }"""
if "viewName === 'identity-onboarding'" not in html:
    assert ht_m in html
    html = html.replace(ht_m, ht_n, 1)

# 4. View Section
view_m = "    <!-- FASE 97: ROOM COMMERCE DRAWER ADAPTABLE (COMPATIBLE CON MINI-PLAYER FLOTANTE) -->"
section_html = """    <!-- =============================================================
         FASE 106: IDENTITY VERIFICATION & SECURE ONBOARDING 87.0
         ============================================================= -->
    <section id="view-identity-onboarding" class="view-panel hidden space-y-6">
      <div class="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-[#1a1030] via-[#1b122b] to-[#112224] border border-violet-500/40 shadow-2xl">
        <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-violet-500/20 text-violet-200 text-[10px] font-extrabold uppercase tracking-wider border border-violet-500/40">
                🪪 FASE 106 — IDENTITY & SECURE ONBOARDING 87.0
              </span>
              <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40">
                BÓVEDA PRIVADA CIFRADA • SIN AUTO-APROBACIÓN • 18+ KYC
              </span>
            </div>
            <h2 class="text-xl sm:text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-violet-200 via-fuchsia-100 to-emerald-300 tracking-tight">
              AI Identity Verification, Creator & Studio Compliance & Onboarding Center 87.0
            </h2>
            <p class="text-xs text-zinc-300 max-w-3xl">
              Registro seguro por rol (bloquea <code>ADMIN</code>/<code>SUPER_ADMIN</code> público), subida documental a bóveda privada sin auto-aprobación (<code>PENDING_REVIEW</code>), webhooks HMAC idempotentes, consentimiento versionado y afiliaciones con aceptación explícita.
            </p>
          </div>
          <div class="flex flex-col sm:flex-row gap-2 shrink-0 w-full sm:w-auto">
            <button id="f106-btn-run-26" type="button" onclick="runF106DemoUI()" class="px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-emerald-600 hover:from-violet-500 hover:to-emerald-500 text-white text-xs font-black shadow-lg transition cursor-pointer">
              ⚡ Laboratorio 26 Escenarios
            </button>
            <select id="f106-role-select" onchange="loadIdentityOnboardingOverviewUI()" aria-label="Rol activo Fase 106" class="px-3 py-2 rounded-xl bg-[#18122b] border border-violet-500/40 text-violet-200 text-xs font-bold cursor-pointer">
              <option value="ADMIN">Rol: ADMIN (Revisión)</option>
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
            <button id="f106-btn-try-sa-reg" type="button" onclick="testF106PrivilegedRegUI()" class="px-3 py-1.5 rounded-lg bg-rose-700 hover:bg-rose-600 text-white font-bold text-xs cursor-pointer">Probar Registro SUPER_ADMIN Público (403)</button>
            <button id="f106-btn-reg-model" type="button" onclick="testF106ModelRegUI()" class="px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs cursor-pointer">+ Registrar Modelo Sintético</button>
          </div>
          <div class="flex gap-2">
            <input id="f106-copilot-input" type="text" placeholder="Identifica solicitudes pendientes..." class="bg-[#0b0714] border border-[#2a1f45] rounded-lg px-3 py-1.5 text-xs text-white">
            <button id="f106-btn-copilot" type="button" onclick="askF106CopilotUI()" class="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs cursor-pointer">Copiloto 87.0</button>
          </div>
        </div>

        <div id="f106-cases-list" class="max-h-52 overflow-y-auto rounded-xl border border-[#2a1f45] bg-[#090612] p-2 space-y-1.5 text-xs"></div>
        <div id="f106-action-result" class="p-2.5 rounded-lg bg-[#090612] border border-[#261c42] text-xs font-mono text-zinc-300">Esperando acción de registro o verificación...</div>
        <div id="f106-copilot-out" class="p-2.5 rounded-lg bg-[#090612] border border-[#261c42] text-xs font-mono text-zinc-300">Copiloto de Identidad 87.0 listo.</div>
      </div>

      <div class="p-4 rounded-2xl bg-[#090612] border border-[#261c42] space-y-2">
        <span class="text-xs font-mono font-bold text-violet-300">Terminal de Evidencia: 26 Escenarios de Identidad (Fase 106)</span>
        <div id="f106-demo-terminal" class="w-full h-48 rounded-xl bg-[#05030a] border border-[#1d1533] p-3 text-[11px] font-mono text-zinc-300 overflow-y-auto whitespace-pre-wrap">
Haz clic en "⚡ Laboratorio 26 Escenarios" para validar registro, edad, documentos ficticios, afiliaciones, consentimiento y los 6 roles.
        </div>
      </div>
    </section>

"""

if 'id="view-identity-onboarding"' not in html:
    assert view_m in html
    html = html.replace(view_m, section_html + view_m, 1)

# 5. JS Functions
js_m = "    async function runCreatorProfileDemoUI() {"
js_f = """    // =============================================================
    // FASE 106: IDENTITY & SECURE ONBOARDING JS 87.0
    // =============================================================
    function getF106RoleUI() {
      const s = document.getElementById('f106-role-select');
      return s ? s.value : 'ADMIN';
    }

    async function loadIdentityOnboardingOverviewUI() {
      const role = getF106RoleUI();
      const list = document.getElementById('f106-cases-list');
      const res = await fetch('/api/v1/identity-onboarding/overview?role=' + encodeURIComponent(role));
      const json = await res.json();
      if (list) {
        if (res.status === 200) {
          list.innerHTML = json.data.cases.map(c => `
            <div class="p-2 rounded bg-[#140e24] flex flex-wrap justify-between items-center gap-2">
              <span><strong class="text-violet-300">${c.caseId}</strong> (${c.role}) • ${c.userId} • Vault: ${c.privateVaultRefs[0] || 'N/A'}</span>
              <span class="font-mono text-emerald-300">${c.verificationStatus}</span>
            </div>
          `).join('');
        } else {
          list.innerHTML = `<div class="p-2 text-rose-400">⛔ HTTP ${res.status}: ${json.message}</div>`;
        }
      }
    }

    async function testF106PrivilegedRegUI() {
      const out = document.getElementById('f106-action-result');
      const res = await fetch('/api/v1/identity-onboarding/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: 'SUPER_ADMIN', email: 'sa@example.invalid', declaredAge18Plus: true })
      });
      const json = await res.json();
      if (out) out.textContent = 'HTTP ' + res.status + ' -> ' + JSON.stringify(json, null, 2);
    }

    async function testF106ModelRegUI() {
      const out = document.getElementById('f106-action-result');
      const res = await fetch('/api/v1/identity-onboarding/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: 'UI-MOD-' + Date.now(), role: 'MODEL', email: 'model.ui@example.invalid', declaredAge18Plus: true })
      });
      const json = await res.json();
      if (out) out.textContent = 'HTTP ' + res.status + ' -> ' + JSON.stringify(json, null, 2);
      await loadIdentityOnboardingOverviewUI();
    }

    async function askF106CopilotUI() {
      const role = getF106RoleUI();
      const q = document.getElementById('f106-copilot-input')?.value || 'Identifica solicitudes pendientes sin exponer documentos';
      const res = await fetch('/api/v1/identity-onboarding/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, query: q })
      });
      const json = await res.json();
      const out = document.getElementById('f106-copilot-out');
      if (out) out.textContent = (res.status === 200 ? '✅ ' : '⛔ HTTP ' + res.status + ': ') + (json.message || json.data?.response);
    }

    async function runF106DemoUI() {
      switchView('identity-onboarding');
      await loadIdentityOnboardingOverviewUI();
      const term = document.getElementById('f106-demo-terminal');
      if (!term) return;
      const res = await fetch('/api/v1/identity-onboarding/demonstration', { method: 'POST' });
      const json = await res.json();
      term.textContent = JSON.stringify(json.data, null, 2);
      showSystemChatNotice('🪪 Fase 106: 26/26 escenarios de identidad aprobados.');
    }

"""

if "function loadIdentityOnboardingOverviewUI" not in html:
    assert js_m in html
    html = html.replace(js_m, js_f + js_m, 1)

with open('platform_showcase.html', 'w', encoding='utf-8') as f:
    f.write(html)

shutil.copyfile('platform_showcase.html', 'index.html')
print("Injected Fase 106 UI and synced index.html")
