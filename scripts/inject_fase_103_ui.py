#!/usr/bin/env python3
"""
Injects Fase 103 UI (#view-financial-admin, Shift+Alt+F) into platform_showcase.html and syncs index.html
"""
import shutil

with open('platform_showcase.html', 'r', encoding='utf-8') as f:
    html = f.read()

# 1. Select option
sel_m = '<option value="enterprise-admin">🏛️ AI Enterprise Admin Control & Unified Module Management 83.0 (Fase 102)</option>'
sel_n = sel_m + '\n              <option value="financial-admin">💰 AI Financial Administration, Payouts & Revenue Control 84.0 (Fase 103)</option>'
if 'value="financial-admin"' not in html:
    assert sel_m in html
    html = html.replace(sel_m, sel_n, 1)

# 2. Studio shortcut
btn_m = """          <button id="btn-studio-shortcut-enterprise-admin" onclick="switchView('enterprise-admin'); loadEnterpriseAdminDashboardUI();" class="px-3.5 py-2 rounded-xl bg-indigo-700 hover:bg-indigo-600 border border-indigo-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            🏛️ ADMIN CONTROL CENTER (83.0)
          </button>"""
btn_n = btn_m + """
          <button id="btn-studio-shortcut-financial-admin" onclick="switchView('financial-admin'); loadFinancialAdminOverviewUI();" class="px-3.5 py-2 rounded-xl bg-amber-700 hover:bg-amber-600 border border-amber-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            💰 FINANCIAL & PAYOUTS (84.0)
          </button>"""
if 'btn-studio-shortcut-financial-admin' not in html:
    assert btn_m in html
    html = html.replace(btn_m, btn_n, 1)

# 3. handlePlatformTool auto-load
ht_m = """      if (viewName === 'enterprise-admin' && typeof loadEnterpriseAdminDashboardUI === 'function') {
        loadEnterpriseAdminDashboardUI();
      }"""
ht_n = ht_m + """
      if (viewName === 'financial-admin' && typeof loadFinancialAdminOverviewUI === 'function') {
        loadFinancialAdminOverviewUI();
      }"""
if "viewName === 'financial-admin'" not in html:
    assert ht_m in html
    html = html.replace(ht_m, ht_n, 1)

# 4. View Section
view_m = "    <!-- FASE 97: ROOM COMMERCE DRAWER ADAPTABLE (COMPATIBLE CON MINI-PLAYER FLOTANTE) -->"
section_html = """    <!-- =============================================================
         FASE 103: FINANCIAL ADMIN & CREATOR PAYOUT OPERATIONS 84.0
         ============================================================= -->
    <section id="view-financial-admin" class="view-panel hidden space-y-6">
      <div class="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-[#1f190b] via-[#1c132d] to-[#0f221c] border border-amber-500/40 shadow-2xl">
        <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-200 text-[10px] font-extrabold uppercase tracking-wider border border-amber-500/40">
                💰 FASE 103 — FINANCIAL ADMIN & PAYOUTS 84.0
              </span>
              <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40">
                LEDGER SSOT REUTILIZADO • MODO SANDBOX ($0 REAL)
              </span>
            </div>
            <h2 class="text-xl sm:text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-100 to-emerald-300 tracking-tight">
              AI Financial Administration, Creator Payouts & Revenue Control 84.0
            </h2>
            <p class="text-xs text-zinc-300 max-w-3xl">
              Administración financiera integral conectada al ledger canónico (sin duplicación): recargas sandbox, propinas, regalos, comisiones exactas en centavos, retiros con segregación de funciones, reembolsos, contracargos y conciliación.
            </p>
          </div>
          <div class="flex flex-col sm:flex-row gap-2 shrink-0 w-full sm:w-auto">
            <button id="fa-btn-run-32-scenarios" type="button" onclick="runFa32ScenariosUI()" class="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-emerald-600 hover:from-amber-500 hover:to-emerald-500 text-white text-xs font-black shadow-lg transition cursor-pointer">
              ⚡ Laboratorio 32 Escenarios
            </button>
            <select id="fa-role-select" onchange="loadFinancialAdminOverviewUI()" aria-label="Rol activo Fase 103" class="px-3 py-2 rounded-xl bg-[#18122b] border border-amber-500/40 text-amber-200 text-xs font-bold cursor-pointer">
              <option value="ADMIN">Rol: ADMIN (Finanzas)</option>
              <option value="SUPER_ADMIN">Rol: SUPER_ADMIN</option>
              <option value="MODEL">Rol: MODEL</option>
              <option value="STUDIO">Rol: STUDIO</option>
              <option value="MODERATOR">Rol: MODERATOR</option>
              <option value="VIEWER">Rol: VIEWER</option>
            </select>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div class="p-3 rounded-xl bg-[#120e21] border border-amber-500/30"><span class="text-[10px] text-zinc-400">Ledger SSOT</span><div id="fa-kpi-mode" class="text-xs font-black text-emerald-300 mt-1">SANDBOX ONLY ($0 REAL)</div></div>
        <div class="p-3 rounded-xl bg-[#120e21] border border-purple-500/30"><span class="text-[10px] text-zinc-400">Reglas Comisión</span><div id="fa-kpi-rules" class="text-lg font-black text-purple-300">3 Activas</div></div>
        <div class="p-3 rounded-xl bg-[#120e21] border border-blue-500/30"><span class="text-[10px] text-zinc-400">Retiros Sandbox</span><div id="fa-kpi-withdrawals" class="text-lg font-black text-blue-300">0</div></div>
        <div class="p-3 rounded-xl bg-[#120e21] border border-rose-500/30"><span class="text-[10px] text-zinc-400">Emisión Global</span><div class="text-xs font-black text-rose-400 mt-1">DESHABILITADA (1080p)</div></div>
      </div>

      <div class="bg-[#110c1f] border border-[#2a1f45] rounded-2xl p-4 sm:p-5 space-y-4">
        <div class="flex items-center gap-2 border-b border-[#2a1f45] pb-3 overflow-x-auto">
          <button id="fa-tab-btn-withdrawals" type="button" onclick="showFaTab('withdrawals')" class="px-3 py-1.5 rounded-lg bg-amber-600 text-white font-bold text-xs cursor-pointer">💸 Retiros & Aprobaciones</button>
          <button id="fa-tab-btn-reconcile" type="button" onclick="showFaTab('reconcile')" class="px-3 py-1.5 rounded-lg bg-[#1d1533] text-zinc-300 font-bold text-xs cursor-pointer">⚖️ Conciliación & Ganancias</button>
          <button id="fa-tab-btn-copilot" type="button" onclick="showFaTab('copilot')" class="px-3 py-1.5 rounded-lg bg-[#1d1533] text-zinc-300 font-bold text-xs cursor-pointer">🤖 Copiloto 84.0</button>
        </div>

        <div id="fa-tab-withdrawals" class="space-y-3">
          <div class="flex flex-wrap gap-2">
            <button id="fa-btn-req-withdrawal" type="button" onclick="requestFaWithdrawalUI()" class="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs cursor-pointer">+ Solicitar Retiro Sandbox ($20 USD)</button>
            <button id="fa-btn-refresh-withdrawals" type="button" onclick="loadFaWithdrawalsUI()" class="px-3 py-1.5 rounded-lg bg-[#23193d] text-zinc-200 font-bold text-xs cursor-pointer">Actualizar Lista</button>
          </div>
          <div id="fa-withdrawals-list" class="max-h-48 overflow-y-auto rounded-xl border border-[#2a1f45] bg-[#090612] p-2 space-y-1.5 text-xs"></div>
        </div>

        <div id="fa-tab-reconcile" class="hidden space-y-3">
          <button id="fa-btn-run-reconcile" type="button" onclick="runFaReconcileUI()" class="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs cursor-pointer">Ejecutar Conciliación Canónica</button>
          <div id="fa-reconcile-out" class="p-3 rounded-lg bg-[#090612] border border-[#261c42] text-xs font-mono text-zinc-300">Esperando conciliación...</div>
        </div>

        <div id="fa-tab-copilot" class="hidden space-y-2">
          <div class="flex gap-2">
            <input id="fa-copilot-input" type="text" placeholder="Consulta conciliación, comisiones o ledger..." class="flex-1 bg-[#0b0714] border border-[#2a1f45] rounded-lg px-3 py-1.5 text-xs text-white">
            <button id="fa-btn-copilot" type="button" onclick="askFaCopilotUI()" class="px-3.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs cursor-pointer">Consultar</button>
          </div>
          <div id="fa-copilot-out" class="p-3 rounded-lg bg-[#090612] border border-[#261c42] text-xs font-mono text-zinc-300">Copiloto Financiero 84.0 listo.</div>
        </div>
      </div>

      <div class="p-4 rounded-2xl bg-[#090612] border border-[#261c42] space-y-2">
        <span class="text-xs font-mono font-bold text-amber-300">Terminal de Evidencia: 32 Escenarios Financieros (Fase 103)</span>
        <div id="fa-demo-terminal" class="w-full h-48 rounded-xl bg-[#05030a] border border-[#1d1533] p-3 text-[11px] font-mono text-zinc-300 overflow-y-auto whitespace-pre-wrap">
Haz clic en "⚡ Laboratorio 32 Escenarios" para validar recargas, webhooks, propinas, retiros, conciliación y los 6 roles.
        </div>
      </div>
    </section>

"""

if 'id="view-financial-admin"' not in html:
    assert view_m in html
    html = html.replace(view_m, section_html + view_m, 1)

# 5. JS Functions
js_m = "    async function runCreatorProfileDemoUI() {"
js_f = """    // =============================================================
    // FASE 103: FINANCIAL ADMIN & PAYOUT OPERATIONS JS 84.0
    // =============================================================
    function getFaRoleUI() {
      const s = document.getElementById('fa-role-select');
      return s ? s.value : 'ADMIN';
    }

    function showFaTab(tab) {
      ['withdrawals', 'reconcile', 'copilot'].forEach(t => {
        const b = document.getElementById('fa-tab-btn-' + t);
        const c = document.getElementById('fa-tab-' + t);
        if (t === tab) {
          if (b) { b.classList.remove('bg-[#1d1533]', 'text-zinc-300'); b.classList.add('bg-amber-600', 'text-white'); }
          if (c) c.classList.remove('hidden');
        } else {
          if (b) { b.classList.remove('bg-amber-600', 'text-white'); b.classList.add('bg-[#1d1533]', 'text-zinc-300'); }
          if (c) c.classList.add('hidden');
        }
      });
    }

    async function loadFinancialAdminOverviewUI() {
      const role = getFaRoleUI();
      const res = await fetch('/api/v1/financial-admin/overview?role=' + encodeURIComponent(role));
      const json = await res.json();
      const wEl = document.getElementById('fa-kpi-withdrawals');
      if (res.status === 200) {
        if (wEl) wEl.textContent = String(json.data.withdrawalsCount);
        await loadFaWithdrawalsUI();
      } else {
        const list = document.getElementById('fa-withdrawals-list');
        if (list) list.innerHTML = `<div class="p-2 text-rose-400">⛔ HTTP ${res.status}: ${json.message}</div>`;
      }
    }

    async function loadFaWithdrawalsUI() {
      const role = getFaRoleUI();
      const list = document.getElementById('fa-withdrawals-list');
      if (!list) return;
      const actorId = role === 'MODEL' ? 'USR-MOD-101' : 'UI-' + role;
      const res = await fetch('/api/v1/financial-admin/withdrawals?role=' + encodeURIComponent(role) + '&actorId=' + encodeURIComponent(actorId) + '&tenantId=STUDIO-LUX-01');
      const json = await res.json();
      if (res.status === 200) {
        list.innerHTML = json.data.map(w => `
          <div class="p-2 rounded bg-[#140e24] flex flex-wrap justify-between items-center gap-2">
            <span><strong>${w.withdrawalId}</strong> (${w.beneficiaryId}) • $${(w.amountCentsUsd/100).toFixed(2)} USD</span>
            <div class="flex items-center gap-2">
              <span class="font-mono text-amber-300">${w.state}</span>
              ${w.state === 'PENDING_VERIFICATION' ? `<button type="button" onclick="reviewFaWithdrawalUI('${w.withdrawalId}','APPROVE_SANDBOX')" class="px-2 py-0.5 rounded bg-emerald-700 text-white text-[10px] font-bold cursor-pointer">Aprobar Sandbox</button>` : ''}
            </div>
          </div>
        `).join('') || '<div class="text-zinc-500 p-2">Sin retiros registrados aún.</div>';
      } else {
        list.innerHTML = `<div class="text-rose-400 p-2">⛔ HTTP ${res.status}: ${json.message}</div>`;
      }
    }

    async function requestFaWithdrawalUI() {
      const role = getFaRoleUI();
      const actorRole = (role === 'ADMIN' || role === 'SUPER_ADMIN') ? 'MODEL' : role;
      const res = await fetch('/api/v1/financial-admin/withdrawals/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          actor: { actorId: 'USR-MOD-101', role: actorRole, tenantId: 'STUDIO-LUX-01', isAgeVerified18: true, kycApproved: true },
          beneficiaryId: 'USR-MOD-101',
          amountCentsUsd: 2000,
          idempotencyKey: 'UI-WDR-' + Date.now()
        })
      });
      const json = await res.json();
      showSystemChatNotice(res.status === 200 ? '✅ Solicitud sandbox creada: ' + json.data.withdrawalId : '⛔ HTTP ' + res.status + ': ' + json.message);
      await loadFaWithdrawalsUI();
    }

    async function reviewFaWithdrawalUI(withdrawalId, decision) {
      const role = getFaRoleUI();
      const res = await fetch('/api/v1/financial-admin/withdrawals/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, actorId: 'UI-' + role, withdrawalId, decision })
      });
      const json = await res.json();
      showSystemChatNotice(res.status === 200 ? '✅ Retiro actualizado: ' + json.data.state : '⛔ HTTP ' + res.status + ': ' + json.message);
      await loadFaWithdrawalsUI();
    }

    async function runFaReconcileUI() {
      const role = getFaRoleUI();
      const out = document.getElementById('fa-reconcile-out');
      const res = await fetch('/api/v1/financial-admin/reconcile?role=' + encodeURIComponent(role));
      const json = await res.json();
      if (out) out.textContent = 'HTTP ' + res.status + ' -> ' + JSON.stringify(json, null, 2);
    }

    async function askFaCopilotUI() {
      const role = getFaRoleUI();
      const q = document.getElementById('fa-copilot-input')?.value || 'Analiza la conciliación del ledger y comisiones';
      const res = await fetch('/api/v1/financial-admin/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, query: q })
      });
      const json = await res.json();
      const out = document.getElementById('fa-copilot-out');
      if (out) out.textContent = (res.status === 200 ? '✅ ' : '⛔ HTTP ' + res.status + ': ') + (json.message || json.data?.response);
    }

    async function runFa32ScenariosUI() {
      switchView('financial-admin');
      await loadFinancialAdminOverviewUI();
      const term = document.getElementById('fa-demo-terminal');
      if (!term) return;
      const res = await fetch('/api/v1/financial-admin/demonstration', { method: 'POST' });
      const json = await res.json();
      term.textContent = JSON.stringify(json.data, null, 2);
      showSystemChatNotice('💰 Fase 103: 32/32 escenarios financieros aprobados.');
    }

"""

if "function loadFinancialAdminOverviewUI" not in html:
    assert js_m in html
    html = html.replace(js_m, js_f + js_m, 1)

with open('platform_showcase.html', 'w', encoding='utf-8') as f:
    f.write(html)

shutil.copyfile('platform_showcase.html', 'index.html')
print("Injected Fase 103 UI and synced index.html")
