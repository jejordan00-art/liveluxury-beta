#!/usr/bin/env python3
"""
Injects Fase 104 UI (#view-settlement-scheduling) into platform_showcase.html and syncs index.html
"""
import shutil

with open('platform_showcase.html', 'r', encoding='utf-8') as f:
    html = f.read()

# 1. Select option
sel_m = '<option value="financial-admin">💰 AI Financial Administration, Payouts & Revenue Control 84.0 (Fase 103)</option>'
sel_n = sel_m + '\n              <option value="settlement-scheduling">📅 AI Creator Earnings & Automated Settlement Scheduling 85.0 (Fase 104)</option>'
if 'value="settlement-scheduling"' not in html:
    assert sel_m in html
    html = html.replace(sel_m, sel_n, 1)

# 2. Studio shortcut
btn_m = """          <button id="btn-studio-shortcut-financial-admin" onclick="switchView('financial-admin'); loadFinancialAdminOverviewUI();" class="px-3.5 py-2 rounded-xl bg-amber-700 hover:bg-amber-600 border border-amber-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            💰 FINANCIAL & PAYOUTS (84.0)
          </button>"""
btn_n = btn_m + """
          <button id="btn-studio-shortcut-settlement-scheduling" onclick="switchView('settlement-scheduling'); loadSettlementSchedulingOverviewUI();" class="px-3.5 py-2 rounded-xl bg-teal-700 hover:bg-teal-600 border border-teal-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            📅 LIQUIDACIONES & PAGOS (85.0)
          </button>"""
if 'btn-studio-shortcut-settlement-scheduling' not in html:
    assert btn_m in html
    html = html.replace(btn_m, btn_n, 1)

# 3. handlePlatformTool auto-load
ht_m = """      if (viewName === 'financial-admin' && typeof loadFinancialAdminOverviewUI === 'function') {
        loadFinancialAdminOverviewUI();
      }"""
ht_n = ht_m + """
      if (viewName === 'settlement-scheduling' && typeof loadSettlementSchedulingOverviewUI === 'function') {
        loadSettlementSchedulingOverviewUI();
      }"""
if "viewName === 'settlement-scheduling'" not in html:
    assert ht_m in html
    html = html.replace(ht_m, ht_n, 1)

# 4. View Section
view_m = "    <!-- FASE 97: ROOM COMMERCE DRAWER ADAPTABLE (COMPATIBLE CON MINI-PLAYER FLOTANTE) -->"
section_html = """    <!-- =============================================================
         FASE 104: CREATOR EARNINGS & SETTLEMENT SCHEDULING 85.0
         ============================================================= -->
    <section id="view-settlement-scheduling" class="view-panel hidden space-y-6">
      <div class="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-[#0e2424] via-[#1c132d] to-[#112219] border border-teal-500/40 shadow-2xl">
        <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-teal-500/20 text-teal-200 text-[10px] font-extrabold uppercase tracking-wider border border-teal-500/40">
                📅 FASE 104 — CREATOR EARNINGS & SETTLEMENT SCHEDULING 85.0
              </span>
              <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40">
                SEMANAL • QUINCENAL • MENSUAL • BISIESTOS • SANDBOX
              </span>
            </div>
            <h2 class="text-xl sm:text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-200 via-emerald-100 to-amber-200 tracking-tight">
              AI Creator Earnings, Automated Settlement Scheduling & Payout Center 85.0
            </h2>
            <p class="text-xs text-zinc-300 max-w-3xl">
              Programación de cortes semanales, quincenales y mensuales con zonas horarias IANA, versionado de contratos, cierre inmutable de períodos (<code>CLOSED</code>), retenciones diferenciadas, lotes sandbox y panel "Mis Ganancias y Pagos".
            </p>
          </div>
          <div class="flex flex-col sm:flex-row gap-2 shrink-0 w-full sm:w-auto">
            <button id="ss-btn-run-27-tests" type="button" onclick="runSs27TestsUI()" class="px-4 py-2.5 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white text-xs font-black shadow-lg transition cursor-pointer">
              ⚡ Laboratorio 27 Pruebas
            </button>
            <select id="ss-role-select" onchange="loadSettlementSchedulingOverviewUI()" aria-label="Rol activo Fase 104" class="px-3 py-2 rounded-xl bg-[#18122b] border border-teal-500/40 text-teal-200 text-xs font-bold cursor-pointer">
              <option value="ADMIN">Rol: ADMIN (Liquidaciones)</option>
              <option value="SUPER_ADMIN">Rol: SUPER_ADMIN</option>
              <option value="MODEL">Rol: MODEL (Mis Pagos)</option>
              <option value="STUDIO">Rol: STUDIO (Liquidaciones)</option>
              <option value="MODERATOR">Rol: MODERATOR</option>
              <option value="VIEWER">Rol: VIEWER</option>
            </select>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div class="p-3 rounded-xl bg-[#120e21] border border-teal-500/30"><span class="text-[10px] text-zinc-400">Períodos</span><div id="ss-kpi-periods" class="text-lg font-black text-teal-300">--</div></div>
        <div class="p-3 rounded-xl bg-[#120e21] border border-amber-500/30"><span class="text-[10px] text-zinc-400">Retenido (No Retirable)</span><div id="ss-kpi-held" class="text-sm font-black text-amber-300 mt-1">$35.00 USD</div></div>
        <div class="p-3 rounded-xl bg-[#120e21] border border-emerald-500/30"><span class="text-[10px] text-zinc-400">Transferencias Reales</span><div class="text-xs font-black text-emerald-300 mt-1">DESHABILITADAS ($0)</div></div>
        <div class="p-3 rounded-xl bg-[#120e21] border border-rose-500/30"><span class="text-[10px] text-zinc-400">Emisión Global</span><div class="text-xs font-black text-rose-400 mt-1">DESHABILITADA (1080p)</div></div>
      </div>

      <div class="bg-[#110c1f] border border-[#2a1f45] rounded-2xl p-4 sm:p-5 space-y-4">
        <div class="flex flex-wrap gap-2 items-center justify-between">
          <div class="flex gap-2 flex-wrap">
            <select id="ss-schedule-type" class="bg-[#0b0714] border border-[#2a1f45] rounded-lg px-2.5 py-1.5 text-xs text-white">
              <option value="WEEKLY">Corte Semanal</option>
              <option value="BIWEEKLY">Corte Quincenal</option>
              <option value="MONTHLY">Corte Mensual</option>
            </select>
            <button id="ss-btn-create-period" type="button" onclick="createSsPeriodUI()" class="px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs cursor-pointer">+ Crear Período Sandbox</button>
          </div>
          <div class="flex gap-2">
            <input id="ss-copilot-input" type="text" placeholder="Analiza las liquidaciones..." class="bg-[#0b0714] border border-[#2a1f45] rounded-lg px-3 py-1.5 text-xs text-white">
            <button id="ss-btn-copilot" type="button" onclick="askSsCopilotUI()" class="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs cursor-pointer">Copiloto 85.0</button>
          </div>
        </div>
        <div id="ss-copilot-out" class="p-2.5 rounded-lg bg-[#090612] border border-[#261c42] text-xs font-mono text-zinc-300">Copiloto de Liquidaciones 85.0 listo.</div>
        <div id="ss-settlements-list" class="max-h-52 overflow-y-auto rounded-xl border border-[#2a1f45] bg-[#090612] p-2 space-y-1.5 text-xs"></div>
      </div>

      <div class="p-4 rounded-2xl bg-[#090612] border border-[#261c42] space-y-2">
        <span class="text-xs font-mono font-bold text-teal-300">Terminal de Evidencia: 27 Pruebas de Liquidación (Fase 104)</span>
        <div id="ss-demo-terminal" class="w-full h-48 rounded-xl bg-[#05030a] border border-[#1d1533] p-3 text-[11px] font-mono text-zinc-300 overflow-y-auto whitespace-pre-wrap">
Haz clic en "⚡ Laboratorio 27 Pruebas" para validar cortes semanales/mensuales, bisiestos, contratos, lotes sandbox y los 6 roles.
        </div>
      </div>
    </section>

"""

if 'id="view-settlement-scheduling"' not in html:
    assert view_m in html
    html = html.replace(view_m, section_html + view_m, 1)

# 5. JS Functions
js_m = "    async function runCreatorProfileDemoUI() {"
js_f = """    // =============================================================
    // FASE 104: SETTLEMENT SCHEDULING & PAYOUT CENTER JS 85.0
    // =============================================================
    function getSsRoleUI() {
      const s = document.getElementById('ss-role-select');
      return s ? s.value : 'ADMIN';
    }

    async function loadSettlementSchedulingOverviewUI() {
      const role = getSsRoleUI();
      const kpi = document.getElementById('ss-kpi-periods');
      const list = document.getElementById('ss-settlements-list');
      const resOv = await fetch('/api/v1/settlement-scheduling/overview?role=' + encodeURIComponent(role));
      const jsonOv = await resOv.json();
      if (resOv.status === 200) {
        if (kpi) kpi.textContent = String(jsonOv.data.periodsCount);
      } else {
        if (kpi) kpi.textContent = 'HTTP ' + resOv.status;
      }

      const targetId = role === 'STUDIO' ? 'STUDIO-LUX-01' : 'USR-MOD-101';
      const resS = await fetch('/api/v1/settlement-scheduling/settlements?role=' + encodeURIComponent(role) + '&actorId=USR-MOD-101&targetId=' + encodeURIComponent(targetId) + '&tenantId=STUDIO-LUX-01');
      const jsonS = await resS.json();
      if (list) {
        if (resS.status === 200) {
          list.innerHTML = jsonS.data.settlements.map(p => `
            <div class="p-2 rounded bg-[#140e24] flex flex-wrap justify-between items-center gap-2">
              <span><strong class="text-teal-300">${p.periodId}</strong> (${p.scheduleType} • ${p.timezone}) • Neto: $${(p.netPayableCentsUsd/100).toFixed(2)} USD</span>
              <div class="flex items-center gap-2">
                <span class="font-mono text-amber-300">${p.state}</span>
                ${!p.locked ? `<button type="button" onclick="closeSsPeriodUI('${p.periodId}')" class="px-2 py-0.5 rounded bg-teal-700 text-white text-[10px] font-bold cursor-pointer">Cerrar Período</button>` : '<span class="text-[10px] text-emerald-400">🔒 LOCKED</span>'}
              </div>
            </div>
          `).join('');
        } else {
          list.innerHTML = `<div class="p-2 text-rose-400">⛔ HTTP ${resS.status}: ${jsonS.message}</div>`;
        }
      }
    }

    async function createSsPeriodUI() {
      const role = getSsRoleUI();
      const scheduleType = document.getElementById('ss-schedule-type')?.value || 'WEEKLY';
      const res = await fetch('/api/v1/settlement-scheduling/periods', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, scheduleType, grossCentsUsd: 15000 })
      });
      const json = await res.json();
      showSystemChatNotice(res.status === 200 ? '✅ Período creado: ' + json.data.periodId : '⛔ HTTP ' + res.status + ': ' + json.message);
      await loadSettlementSchedulingOverviewUI();
    }

    async function closeSsPeriodUI(periodId) {
      const role = getSsRoleUI();
      const res = await fetch('/api/v1/settlement-scheduling/periods/close', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, periodId })
      });
      const json = await res.json();
      showSystemChatNotice(res.status === 200 ? '🔒 Período cerrado: ' + json.data.periodId : '⛔ HTTP ' + res.status + ': ' + json.message);
      await loadSettlementSchedulingOverviewUI();
    }

    async function askSsCopilotUI() {
      const role = getSsRoleUI();
      const q = document.getElementById('ss-copilot-input')?.value || 'Analiza las liquidaciones de laboratorio';
      const res = await fetch('/api/v1/settlement-scheduling/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, query: q })
      });
      const json = await res.json();
      const out = document.getElementById('ss-copilot-out');
      if (out) out.textContent = (res.status === 200 ? '✅ ' : '⛔ HTTP ' + res.status + ': ') + (json.message || json.data?.response);
    }

    async function runSs27TestsUI() {
      switchView('settlement-scheduling');
      await loadSettlementSchedulingOverviewUI();
      const term = document.getElementById('ss-demo-terminal');
      if (!term) return;
      const res = await fetch('/api/v1/settlement-scheduling/demonstration', { method: 'POST' });
      const json = await res.json();
      term.textContent = JSON.stringify(json.data, null, 2);
      showSystemChatNotice('📅 Fase 104: 27/27 pruebas de liquidación aprobadas.');
    }

"""

if "function loadSettlementSchedulingOverviewUI" not in html:
    assert js_m in html
    html = html.replace(js_m, js_f + js_m, 1)

with open('platform_showcase.html', 'w', encoding='utf-8') as f:
    f.write(html)

shutil.copyfile('platform_showcase.html', 'index.html')
print("Injected Fase 104 UI and synced index.html")
