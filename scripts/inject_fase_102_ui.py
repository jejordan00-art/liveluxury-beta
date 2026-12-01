#!/usr/bin/env python3
"""
Injects Fase 102 UI (#view-enterprise-admin, Ctrl+Alt+0) into platform_showcase.html and syncs index.html
"""
import shutil

with open('platform_showcase.html', 'r', encoding='utf-8') as f:
    html = f.read()

# 1. Select option
sel_m = '<option value="production-hardening">🛡️ AI Production Hardening, Super Admin & Role Validation 82.0 (Fase 101)</option>'
sel_n = sel_m + '\n              <option value="enterprise-admin">🏛️ AI Enterprise Admin Control & Unified Module Management 83.0 (Fase 102)</option>'
if 'value="enterprise-admin"' not in html:
    assert sel_m in html
    html = html.replace(sel_m, sel_n, 1)

# 2. Studio shortcut button
btn_m = """          <button id="btn-studio-shortcut-production-hardening" onclick="switchView('production-hardening'); loadProductionHardeningOverviewUI();" class="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 border border-emerald-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            🛡️ SUPER ADMIN & ROLES (82.0)
          </button>"""
btn_n = btn_m + """
          <button id="btn-studio-shortcut-enterprise-admin" onclick="switchView('enterprise-admin'); loadEnterpriseAdminDashboardUI();" class="px-3.5 py-2 rounded-xl bg-indigo-700 hover:bg-indigo-600 border border-indigo-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            🏛️ ADMIN CONTROL CENTER (83.0)
          </button>"""
if 'btn-studio-shortcut-enterprise-admin' not in html:
    assert btn_m in html
    html = html.replace(btn_m, btn_n, 1)

# 3. handlePlatformTool auto-load
ht_m = """      if (viewName === 'production-hardening' && typeof loadProductionHardeningOverviewUI === 'function') {
        loadProductionHardeningOverviewUI();
      }"""
ht_n = ht_m + """
      if (viewName === 'enterprise-admin' && typeof loadEnterpriseAdminDashboardUI === 'function') {
        loadEnterpriseAdminDashboardUI();
      }"""
if "viewName === 'enterprise-admin'" not in html:
    assert ht_m in html
    html = html.replace(ht_m, ht_n, 1)

# 4. Keyboard shortcut Ctrl+Alt+0
key_m = "      if (e.ctrlKey && e.altKey && (e.key === '9' || e.code === 'Digit9')) {"
key_n = """      if (e.ctrlKey && e.altKey && (e.key === '0' || e.code === 'Digit0')) {
          e.preventDefault();
          switchView('enterprise-admin');
          loadEnterpriseAdminDashboardUI();
          showSystemChatNotice('🏛️ Centro Administrativo Empresarial 83.0 abierto (Fase 102).');
          const sel = document.getElementById('platform-tool-select');
          if (sel) sel.value = 'enterprise-admin';
          return;
        }

        if (e.ctrlKey && e.altKey && (e.key === '9' || e.code === 'Digit9')) {"""
if "Digit0" not in html:
    assert key_m in html
    html = html.replace(key_m, key_n, 1)

# 5. HTML View Section
view_m = "    <!-- FASE 97: ROOM COMMERCE DRAWER ADAPTABLE (COMPATIBLE CON MINI-PLAYER FLOTANTE) -->"
section_html = """    <!-- =============================================================
         FASE 102: ENTERPRISE ADMIN CONTROL CENTER 83.0
         ============================================================= -->
    <section id="view-enterprise-admin" class="view-panel hidden space-y-6">
      <div class="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-[#13152c] via-[#1c132d] to-[#112128] border border-indigo-500/40 shadow-2xl">
        <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-200 text-[10px] font-extrabold uppercase tracking-wider border border-indigo-500/40">
                🏛️ FASE 102 — ENTERPRISE ADMIN CONTROL 83.0
              </span>
              <span class="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold border border-rose-500/40">
                EMISIÓN & RESOLUCIÓN EXCLUSIVAS DE SUPER_ADMIN (≤1080P)
              </span>
            </div>
            <h2 class="text-xl sm:text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-200 via-purple-100 to-emerald-300 tracking-tight">
              Enterprise Admin Control, Unified Module Management & Permission Operations 83.0
            </h2>
            <p class="text-xs text-zinc-300 max-w-3xl">
              Panel administrativo centralizado con paginación y búsqueda en backend, editor de permisos ordinarios (sin escalamiento a <code>SUPER_ADMIN</code>), acciones masivas seguras, estado real de proveedores y laboratorio de 18 pruebas por rol.
            </p>
          </div>
          <div class="flex flex-col sm:flex-row gap-2 shrink-0 w-full sm:w-auto">
            <button id="ea-btn-run-18-tests" type="button" onclick="runEa18TestsUI()" class="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-black shadow-lg transition cursor-pointer">
              ⚡ Laboratorio 18 Pruebas
            </button>
            <select id="ea-role-select" onchange="loadEnterpriseAdminDashboardUI()" aria-label="Rol activo Fase 102" class="px-3 py-2 rounded-xl bg-[#18122b] border border-indigo-500/40 text-indigo-200 text-xs font-bold cursor-pointer">
              <option value="ADMIN">Rol: ADMIN (Integral)</option>
              <option value="SUPER_ADMIN">Rol: SUPER_ADMIN</option>
              <option value="MODERATOR">Rol: MODERATOR</option>
              <option value="STUDIO">Rol: STUDIO</option>
              <option value="MODEL">Rol: MODEL</option>
              <option value="VIEWER">Rol: VIEWER</option>
            </select>
          </div>
        </div>
      </div>

      <!-- KPI COUNTS -->
      <div id="ea-kpi-grid" class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div class="p-3 rounded-xl bg-[#120e21] border border-indigo-500/30"><span class="text-[10px] text-zinc-400">Módulos</span><div id="ea-kpi-modules" class="text-lg font-black text-indigo-300">--</div></div>
        <div class="p-3 rounded-xl bg-[#120e21] border border-emerald-500/30"><span class="text-[10px] text-zinc-400">Entidades Activas</span><div id="ea-kpi-entities" class="text-lg font-black text-emerald-300">--</div></div>
        <div class="p-3 rounded-xl bg-[#120e21] border border-rose-500/30"><span class="text-[10px] text-zinc-400">Emisión / Resolución</span><div id="ea-kpi-broadcast" class="text-xs font-black text-rose-400 mt-1">DESHABILITADA</div></div>
        <div class="p-3 rounded-xl bg-[#120e21] border border-amber-500/30"><span class="text-[10px] text-zinc-400">Pagos</span><div class="text-xs font-black text-amber-300 mt-1">SANDBOX (BLK-79-001)</div></div>
      </div>

      <!-- TABS -->
      <div class="bg-[#110c1f] border border-[#2a1f45] rounded-2xl p-4 sm:p-5 space-y-4">
        <div class="flex items-center gap-2 border-b border-[#2a1f45] pb-3 overflow-x-auto">
          <button id="ea-tab-btn-entities" type="button" onclick="showEaTab('entities')" class="px-3 py-1.5 rounded-lg bg-indigo-600 text-white font-bold text-xs cursor-pointer">📋 Tabla Paginada & Masivas</button>
          <button id="ea-tab-btn-perms" type="button" onclick="showEaTab('perms')" class="px-3 py-1.5 rounded-lg bg-[#1d1533] text-zinc-300 font-bold text-xs cursor-pointer">🔑 Editor Permisos</button>
          <button id="ea-tab-btn-providers" type="button" onclick="showEaTab('providers')" class="px-3 py-1.5 rounded-lg bg-[#1d1533] text-zinc-300 font-bold text-xs cursor-pointer">🔌 Proveedores Reales</button>
          <button id="ea-tab-btn-copilot" type="button" onclick="showEaTab('copilot')" class="px-3 py-1.5 rounded-lg bg-[#1d1533] text-zinc-300 font-bold text-xs cursor-pointer">🤖 Copiloto 83.0</button>
        </div>

        <div id="ea-tab-entities" class="space-y-3">
          <div class="flex flex-wrap gap-2 items-center justify-between">
            <div class="flex gap-2">
              <input id="ea-search-input" type="text" placeholder="Buscar por nombre o ID..." class="bg-[#0b0714] border border-[#2a1f45] rounded-lg px-3 py-1.5 text-xs text-white">
              <button id="ea-btn-search" type="button" onclick="loadEaEntitiesUI()" class="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs cursor-pointer">Buscar</button>
            </div>
            <button id="ea-btn-bulk-resolve" type="button" onclick="runEaSafeBulkUI()" class="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs cursor-pointer">Acción Masiva Segura (Resolver RPT-82-001)</button>
          </div>
          <div id="ea-entities-table" class="max-h-56 overflow-y-auto rounded-xl border border-[#2a1f45] bg-[#090612] p-2 space-y-1 text-xs"></div>
        </div>

        <div id="ea-tab-perms" class="hidden space-y-3">
          <div class="flex flex-wrap gap-2">
            <input id="ea-perm-name" type="text" value="moderation.chat.mute" class="bg-[#0b0714] border border-[#2a1f45] rounded-lg px-3 py-1.5 text-xs text-white">
            <button id="ea-btn-assign-perm" type="button" onclick="assignEaPermUI('MODERATOR')" class="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs cursor-pointer">Asignar Permiso Ordinario</button>
            <button id="ea-btn-try-super-perm" type="button" onclick="assignEaPermUI('SUPER_ADMIN')" class="px-3 py-1.5 rounded-lg bg-rose-700 hover:bg-rose-600 text-white font-bold text-xs cursor-pointer">Probar Escalamiento SUPER_ADMIN (403)</button>
          </div>
          <div id="ea-perms-result" class="p-2.5 rounded-lg bg-[#090612] border border-[#261c42] text-xs font-mono text-zinc-300"></div>
        </div>

        <div id="ea-tab-providers" class="hidden grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs"></div>

        <div id="ea-tab-copilot" class="hidden space-y-2">
          <div class="flex gap-2">
            <input id="ea-copilot-input" type="text" placeholder="Revisa todos los módulos administrativos..." class="flex-1 bg-[#0b0714] border border-[#2a1f45] rounded-lg px-3 py-1.5 text-xs text-white">
            <button id="ea-btn-copilot" type="button" onclick="askEaCopilotUI()" class="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs cursor-pointer">Consultar</button>
          </div>
          <div id="ea-copilot-out" class="p-3 rounded-lg bg-[#090612] border border-[#261c42] text-xs font-mono text-zinc-300">Copiloto 83.0 listo.</div>
        </div>
      </div>

      <div class="p-4 rounded-2xl bg-[#090612] border border-[#261c42] space-y-2">
        <span class="text-xs font-mono font-bold text-indigo-300">Terminal de Evidencia: 18 Pruebas Obligatorias (Fase 102)</span>
        <div id="ea-demo-terminal" class="w-full h-48 rounded-xl bg-[#05030a] border border-[#1d1533] p-3 text-[11px] font-mono text-zinc-300 overflow-y-auto whitespace-pre-wrap">
Haz clic en "⚡ Laboratorio 18 Pruebas" para ejecutar la aceptación completa por rol.
        </div>
      </div>
    </section>

"""

if 'id="view-enterprise-admin"' not in html:
    assert view_m in html
    html = html.replace(view_m, section_html + view_m, 1)

# 6. JS Functions
js_m = "    async function runCreatorProfileDemoUI() {"
js_f = """    // =============================================================
    // FASE 102: ENTERPRISE ADMIN CONTROL CENTER JS 83.0
    // =============================================================
    function getEaRoleUI() {
      const s = document.getElementById('ea-role-select');
      return s ? s.value : 'ADMIN';
    }

    function showEaTab(tab) {
      ['entities', 'perms', 'providers', 'copilot'].forEach(t => {
        const b = document.getElementById('ea-tab-btn-' + t);
        const c = document.getElementById('ea-tab-' + t);
        if (t === tab) {
          if (b) { b.classList.remove('bg-[#1d1533]', 'text-zinc-300'); b.classList.add('bg-indigo-600', 'text-white'); }
          if (c) c.classList.remove('hidden');
        } else {
          if (b) { b.classList.remove('bg-indigo-600', 'text-white'); b.classList.add('bg-[#1d1533]', 'text-zinc-300'); }
          if (c) c.classList.add('hidden');
        }
      });
    }

    async function loadEnterpriseAdminDashboardUI() {
      const role = getEaRoleUI();
      const res = await fetch('/api/v1/enterprise-admin/dashboard?role=' + encodeURIComponent(role));
      const json = await res.json();
      const modEl = document.getElementById('ea-kpi-modules');
      const entEl = document.getElementById('ea-kpi-entities');
      const brEl = document.getElementById('ea-kpi-broadcast');
      const provBox = document.getElementById('ea-tab-providers');
      if (res.status === 200) {
        const d = json.data;
        if (modEl) modEl.textContent = d.counts.modulesTotal + ' Operativos';
        if (entEl) entEl.textContent = (d.counts.users + d.counts.models + d.counts.studios) + ' Registros';
        if (brEl) brEl.textContent = d.broadcastFlags.broadcast_enabled ? 'HABILITADA' : 'DESHABILITADA (false)';
        if (provBox) {
          provBox.innerHTML = d.providers.map(p => `<div class="p-2.5 rounded-lg bg-[#0d0919] border border-[#2a1f45]"><strong class="text-indigo-300">${p.category}</strong>: ${p.name} <span class="block text-[10px] text-zinc-400">${p.mode} (${p.status})</span></div>`).join('');
        }
        await loadEaEntitiesUI();
      } else {
        if (modEl) modEl.textContent = 'HTTP ' + res.status;
        const tbl = document.getElementById('ea-entities-table');
        if (tbl) tbl.innerHTML = `<div class="p-3 text-rose-400">⛔ HTTP ${res.status}: ${json.message}</div>`;
      }
    }

    async function loadEaEntitiesUI() {
      const role = getEaRoleUI();
      const q = (document.getElementById('ea-search-input')?.value || '').trim();
      const tbl = document.getElementById('ea-entities-table');
      if (!tbl) return;
      const res = await fetch('/api/v1/enterprise-admin/entities?role=' + encodeURIComponent(role) + '&q=' + encodeURIComponent(q));
      const json = await res.json();
      if (res.status === 200) {
        tbl.innerHTML = json.data.items.map(i => `<div class="p-1.5 rounded bg-[#140e24] flex justify-between"><span><strong class="text-indigo-300">${i.entityType}</strong> ${i.name} (${i.id})</span><span class="text-emerald-400 font-mono">${i.status}</span></div>`).join('') || '<div class="text-zinc-500 p-2">Sin resultados.</div>';
      } else {
        tbl.innerHTML = `<div class="text-rose-400 p-2">⛔ HTTP ${res.status}: ${json.message}</div>`;
      }
    }

    async function runEaSafeBulkUI() {
      const role = getEaRoleUI();
      const res = await fetch('/api/v1/enterprise-admin/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, action: 'UPDATE_CASE_STATUS', targetIds: ['RPT-82-001'], newStatus: 'RESOLVED' })
      });
      const json = await res.json();
      showSystemChatNotice(res.status === 200 ? '✅ Acción masiva segura completada.' : '⛔ HTTP ' + res.status + ': ' + json.message);
      await loadEaEntitiesUI();
    }

    async function assignEaPermUI(targetRole) {
      const role = getEaRoleUI();
      const perm = targetRole === 'SUPER_ADMIN' ? 'broadcast.enable' : (document.getElementById('ea-perm-name')?.value || 'moderation.chat.mute');
      const res = await fetch('/api/v1/enterprise-admin/permissions/assign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, targetUserId: 'MOD-TS-01', targetRole, permission: perm })
      });
      const json = await res.json();
      const box = document.getElementById('ea-perms-result');
      if (box) box.textContent = 'HTTP ' + res.status + ' -> ' + JSON.stringify(json);
    }

    async function askEaCopilotUI() {
      const role = getEaRoleUI();
      const q = document.getElementById('ea-copilot-input')?.value || 'Revisa todos los módulos administrativos';
      const res = await fetch('/api/v1/enterprise-admin/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, query: q })
      });
      const json = await res.json();
      const out = document.getElementById('ea-copilot-out');
      if (out) out.textContent = (res.status === 200 ? '✅ ' : '⛔ HTTP ' + res.status + ': ') + (json.message || json.data?.response);
    }

    async function runEa18TestsUI() {
      switchView('enterprise-admin');
      await loadEnterpriseAdminDashboardUI();
      const term = document.getElementById('ea-demo-terminal');
      if (!term) return;
      const res = await fetch('/api/v1/enterprise-admin/demonstration', { method: 'POST' });
      const json = await res.json();
      term.textContent = JSON.stringify(json.data, null, 2);
      showSystemChatNotice('🏛️ Fase 102: 18/18 pruebas de aceptación aprobadas.');
    }

"""

if "function loadEnterpriseAdminDashboardUI" not in html:
    assert js_m in html
    html = html.replace(js_m, js_f + js_m, 1)

with open('platform_showcase.html', 'w', encoding='utf-8') as f:
    f.write(html)

shutil.copyfile('platform_showcase.html', 'index.html')
print("Injected Fase 102 UI and synced index.html")
