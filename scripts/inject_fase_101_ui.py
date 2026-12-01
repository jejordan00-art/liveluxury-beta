#!/usr/bin/env python3
"""
Injects Fase 101 UI (#view-production-hardening, Ctrl+Alt+9) into platform_showcase.html and syncs index.html
"""
import shutil

with open('platform_showcase.html', 'r', encoding='utf-8') as f:
    html = f.read()

# 1. Option in #platform-tool-select
select_marker = '<option value="ultimate-integration">🏆 AI Ultimate System Integration & Enterprise Launch Validation 81.0 (Fase 100)</option>'
select_new = select_marker + '\n              <option value="production-hardening">🛡️ AI Production Hardening, Super Admin & Role Validation 82.0 (Fase 101)</option>'
if 'value="production-hardening"' not in html:
    assert select_marker in html, "select_marker not found"
    html = html.replace(select_marker, select_new, 1)

# 2. Shortcut button in #view-studio
studio_marker = """          <button id="btn-studio-shortcut-ultimate-integration" onclick="switchView('ultimate-integration'); loadUltimateIntegrationOverviewUI();" class="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 border border-amber-300/40 text-white font-bold text-xs shadow transition cursor-pointer">
            🏆 VALIDACIÓN DE LANZAMIENTO (81.0)
          </button>"""
studio_new = studio_marker + """
          <button id="btn-studio-shortcut-production-hardening" onclick="switchView('production-hardening'); loadProductionHardeningOverviewUI();" class="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 border border-emerald-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            🛡️ SUPER ADMIN & ROLES (82.0)
          </button>"""
if 'btn-studio-shortcut-production-hardening' not in html:
    assert studio_marker in html, "studio_marker not found"
    html = html.replace(studio_marker, studio_new, 1)

# 3. Keyboard shortcut Ctrl+Alt+9
key_marker = "      if (e.ctrlKey && e.altKey && (e.key === '8' || e.code === 'Digit8')) {"
key_new = """      if (e.ctrlKey && e.altKey && (e.key === '9' || e.code === 'Digit9')) {
          e.preventDefault();
          switchView('production-hardening');
          loadProductionHardeningOverviewUI();
          showSystemChatNotice('🛡️ Centro de Mando: Production Hardening & Super Admin Governance 82.0 abierto (Fase 101).');
          const sel = document.getElementById('platform-tool-select');
          if (sel) sel.value = 'production-hardening';
          return;
        }

        if (e.ctrlKey && e.altKey && (e.key === '8' || e.code === 'Digit8')) {"""
if "Digit9" not in html:
    assert key_marker in html, "key_marker not found"
    html = html.replace(key_marker, key_new, 1)

# 4. Section #view-production-hardening
view_marker = "    <!-- FASE 97: ROOM COMMERCE DRAWER ADAPTABLE (COMPATIBLE CON MINI-PLAYER FLOTANTE) -->"
section_html = """    <!-- =============================================================
         FASE 101: PRODUCTION HARDENING, SUPER ADMIN & ROLE VALIDATION 82.0
         ============================================================= -->
    <section id="view-production-hardening" class="view-panel hidden space-y-6">

      <!-- HEADER -->
      <div class="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-[#0e1e26] via-[#17122b] to-[#11241c] border border-emerald-500/40 shadow-2xl">
        <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-200 text-[10px] font-extrabold uppercase tracking-wider border border-emerald-500/40">
                🛡️ FASE 101 — HARDENING & SUPER ADMIN GOVERNANCE 82.0
              </span>
              <span class="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold border border-rose-500/40">
                SOLO SUPER_ADMIN ACTIVA EMISIÓN Y RESOLUCIÓN (≤1080P)
              </span>
              <span class="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/40">
                6 ROLES PROBADOS • ADMIN INTEGRAL
              </span>
            </div>
            <h2 class="text-xl sm:text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-200 via-teal-100 to-amber-200 tracking-tight">
              AI Platform Production Hardening, Super Admin Governance & Role Validation 82.0
            </h2>
            <p class="text-xs text-zinc-300 max-w-3xl leading-relaxed">
              Centro centralizado de administración integral para <strong>ADMIN</strong>, control exclusivo de <strong>SUPER_ADMIN</strong> sobre transmisiones y resoluciones (máximo 1080p, inicialmente deshabilitadas) y validación independiente de los 6 roles (Espectador, Modelo, Estudio, Moderador, Admin, Super Admin).
            </p>
          </div>
          <div class="flex flex-col sm:flex-row gap-2 shrink-0 w-full sm:w-auto">
            <button id="btn-ph-run-32-scenarios" type="button" onclick="runPh32ScenariosUI()" class="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-black shadow-lg transition cursor-pointer">
              ⚡ Laboratorio 32 Escenarios por Rol
            </button>
            <select id="ph-active-role-select" onchange="loadProductionHardeningOverviewUI()" aria-label="Rol activo de prueba" class="px-3 py-2 rounded-xl bg-[#18122b] border border-emerald-500/40 text-emerald-200 text-xs font-bold cursor-pointer">
              <option value="ADMIN">Rol Prueba: ADMIN (Integral)</option>
              <option value="SUPER_ADMIN">Rol Prueba: SUPER_ADMIN (Crítico)</option>
              <option value="MODEL">Rol Prueba: MODEL</option>
              <option value="STUDIO">Rol Prueba: STUDIO</option>
              <option value="MODERATOR">Rol Prueba: MODERATOR</option>
              <option value="VIEWER">Rol Prueba: VIEWER</option>
            </select>
          </div>
        </div>
      </div>

      <!-- KPI FLAGS -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div class="p-3.5 rounded-xl bg-[#120e21] border border-rose-500/30">
          <span class="text-[10px] text-zinc-400 uppercase font-bold">Emisión Global</span>
          <div id="ph-flag-broadcast" class="text-sm font-black text-rose-400 mt-1">DESHABILITADA (false)</div>
        </div>
        <div class="p-3.5 rounded-xl bg-[#120e21] border border-amber-500/30">
          <span class="text-[10px] text-zinc-400 uppercase font-bold">Selector Resolución</span>
          <div id="ph-flag-resolution" class="text-sm font-black text-amber-300 mt-1">DESHABILITADO (false)</div>
        </div>
        <div class="p-3.5 rounded-xl bg-[#120e21] border border-emerald-500/30">
          <span class="text-[10px] text-zinc-400 uppercase font-bold">Tope Máximo</span>
          <div class="text-sm font-black text-emerald-300 mt-1">1920 × 1080 (1080p)</div>
        </div>
        <div class="p-3.5 rounded-xl bg-[#120e21] border border-purple-500/30">
          <span class="text-[10px] text-zinc-400 uppercase font-bold">Módulos Admin</span>
          <div id="ph-admin-modules-count" class="text-sm font-black text-purple-300 mt-1">12 Operativos</div>
        </div>
      </div>

      <!-- TABS -->
      <div class="bg-[#110c1f] border border-[#2a1f45] rounded-2xl p-4 sm:p-5 space-y-4">
        <div class="flex items-center gap-2 border-b border-[#2a1f45] pb-3 overflow-x-auto">
          <button id="ph-tab-btn-admin" type="button" onclick="showPhTab('admin')" class="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold text-xs cursor-pointer">🏛️ Panel Admin Integral</button>
          <button id="ph-tab-btn-super" type="button" onclick="showPhTab('super')" class="px-3 py-1.5 rounded-lg bg-[#1d1533] text-zinc-300 font-bold text-xs cursor-pointer">🔐 Gobernanza SUPER_ADMIN</button>
          <button id="ph-tab-btn-matrix" type="button" onclick="showPhTab('matrix')" class="px-3 py-1.5 rounded-lg bg-[#1d1533] text-zinc-300 font-bold text-xs cursor-pointer">📊 Matriz 6 Roles & Auditoría</button>
          <button id="ph-tab-btn-copilot" type="button" onclick="showPhTab('copilot')" class="px-3 py-1.5 rounded-lg bg-[#1d1533] text-zinc-300 font-bold text-xs cursor-pointer">🤖 Copiloto 82.0</button>
        </div>

        <!-- TAB 1: ADMIN INTEGRAL -->
        <div id="ph-tab-admin" class="space-y-4">
          <div id="ph-admin-modules-grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs"></div>
          <div class="p-3 rounded-xl bg-[#0c0817] border border-[#281e45] space-y-2">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <strong class="text-xs text-emerald-300">Gestión de Entidades (Usuarios, Modelos, Estudios, Agencias, Moderadores, Denuncias)</strong>
              <div class="flex gap-2">
                <input id="ph-new-entity-name" type="text" placeholder="Nombre nueva entidad..." class="bg-[#161029] border border-[#322657] rounded px-2.5 py-1 text-xs text-white">
                <button id="ph-btn-create-entity" type="button" onclick="createPhEntityUI()" class="px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer">+ Crear</button>
              </div>
            </div>
            <div id="ph-entities-list" class="max-h-48 overflow-y-auto space-y-1 text-xs"></div>
          </div>
        </div>

        <!-- TAB 2: SUPER ADMIN EXCLUSIVE -->
        <div id="ph-tab-super" class="hidden space-y-3">
          <p class="text-xs text-zinc-300">
            Únicamente el rol <strong>SUPER_ADMIN</strong> con MFA y reautenticación puede activar o desactivar transmisiones y resoluciones (máx 1080p). Cualquier otro rol recibe <code>HTTP 403</code> del backend.
          </p>
          <div class="flex flex-wrap gap-2">
            <button id="ph-btn-sa-enable-res" type="button" onclick="executePhSuperAdminActionUI('broadcast.resolution.enable', ['720p','1080p'])" class="px-3 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs cursor-pointer">Habilitar Resolución 720p/1080p</button>
            <button id="ph-btn-sa-try-4k" type="button" onclick="executePhSuperAdminActionUI('broadcast.resolution.enable', ['4K'])" class="px-3 py-2 rounded-lg bg-rose-700 hover:bg-rose-600 text-white font-bold text-xs cursor-pointer">Probar 4K (Debe Rechazar 422)</button>
            <button id="ph-btn-sa-restore" type="button" onclick="restorePhBroadcastLockUI()" class="px-3 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs cursor-pointer">Restaurar Bloqueo Seguro (Deshabilitado)</button>
          </div>
          <div id="ph-sa-action-result" class="p-3 rounded-lg bg-[#090612] border border-[#261c42] text-xs font-mono text-zinc-300">Esperando acción de gobernanza...</div>
        </div>

        <!-- TAB 3: MATRIX & AUDIT -->
        <div id="ph-tab-matrix" class="hidden space-y-3">
          <div class="max-h-60 overflow-auto rounded-xl border border-[#2a1f45] bg-[#0b0714]">
            <table class="w-full text-left text-[11px] text-zinc-300">
              <thead class="bg-[#18112b] text-[10px] uppercase text-zinc-400 sticky top-0">
                <tr>
                  <th class="p-2">Funcionalidad</th>
                  <th class="p-2">Viewer</th>
                  <th class="p-2">Modelo</th>
                  <th class="p-2">Estudio</th>
                  <th class="p-2">Moderador</th>
                  <th class="p-2">Admin</th>
                  <th class="p-2">Super Admin</th>
                </tr>
              </thead>
              <tbody id="ph-matrix-body" class="divide-y divide-[#1f1736]"></tbody>
            </table>
          </div>
          <div id="ph-audit-list" class="max-h-40 overflow-y-auto p-2 rounded-xl bg-[#090612] border border-[#261c42] text-[11px] font-mono text-zinc-300 space-y-1"></div>
        </div>

        <!-- TAB 4: COPILOT -->
        <div id="ph-tab-copilot" class="hidden space-y-3">
          <div class="flex gap-2">
            <input id="ph-copilot-input" type="text" placeholder="Consulta de roles, endpoints o seguridad..." class="flex-1 bg-[#0b0714] border border-[#2a1f45] rounded-lg px-3 py-1.5 text-xs text-white">
            <button id="ph-btn-copilot-send" type="button" onclick="askPhCopilotUI()" class="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer">Consultar</button>
          </div>
          <div id="ph-copilot-output" class="p-3 rounded-lg bg-[#090612] border border-[#261c42] text-xs font-mono text-zinc-300 min-h-14">Copiloto 82.0 listo.</div>
        </div>
      </div>

      <!-- TERMINAL 32 ESCENARIOS -->
      <div class="p-4 rounded-2xl bg-[#090612] border border-[#261c42] space-y-2">
        <div class="flex justify-between items-center text-xs font-mono">
          <span class="text-emerald-300 font-bold">Terminal de Evidencia: Laboratorio de 32 Escenarios por Rol (Fase 101)</span>
          <span class="text-zinc-400">ProductionHardeningSuperAdminEngine 82.0</span>
        </div>
        <div id="ph-demo-terminal" class="w-full h-52 rounded-xl bg-[#05030a] border border-[#1d1533] p-3 text-[11px] font-mono text-zinc-300 overflow-y-auto whitespace-pre-wrap">
Haz clic en "⚡ Laboratorio 32 Escenarios por Rol" para ejecutar pruebas independientes de Modelo, Estudio, Espectador, Moderador, Admin y Super Admin.
        </div>
      </div>

    </section>

"""

if 'id="view-production-hardening"' not in html:
    assert view_marker in html, "view_marker not found"
    html = html.replace(view_marker, section_html + view_marker, 1)

# 5. JS logic
js_marker = "    async function runCreatorProfileDemoUI() {"
js_new = """    // =============================================================
    // FASE 101: PRODUCTION HARDENING & SUPER ADMIN GOVERNANCE 82.0
    // =============================================================
    function getSelectedPhRoleUI() {
      const sel = document.getElementById('ph-active-role-select');
      return sel ? sel.value : 'ADMIN';
    }

    function showPhTab(tabName) {
      ['admin', 'super', 'matrix', 'copilot'].forEach(t => {
        const b = document.getElementById('ph-tab-btn-' + t);
        const c = document.getElementById('ph-tab-' + t);
        if (t === tabName) {
          if (b) { b.classList.remove('bg-[#1d1533]', 'text-zinc-300'); b.classList.add('bg-emerald-600', 'text-white'); }
          if (c) c.classList.remove('hidden');
        } else {
          if (b) { b.classList.remove('bg-emerald-600', 'text-white'); b.classList.add('bg-[#1d1533]', 'text-zinc-300'); }
          if (c) c.classList.add('hidden');
        }
      });
      if (tabName === 'matrix') loadPhMatrixAndAuditUI();
    }

    async function loadProductionHardeningOverviewUI() {
      try {
        const role = getSelectedPhRoleUI();
        const resOv = await fetch('/api/v1/production-hardening/overview');
        const jsonOv = await resOv.json();
        if (jsonOv.status === 'ok') {
          const fl = jsonOv.data.broadcastFlags;
          const bEl = document.getElementById('ph-flag-broadcast');
          const rEl = document.getElementById('ph-flag-resolution');
          if (bEl) bEl.textContent = fl.broadcast_enabled ? 'HABILITADA (true)' : 'DESHABILITADA (false)';
          if (rEl) rEl.textContent = fl.broadcast_resolution_selection_enabled ? 'HABILITADO (' + fl.enabledResolutions.join(',') + ')' : 'DESHABILITADO (false)';
        }

        const grid = document.getElementById('ph-admin-modules-grid');
        const resMods = await fetch('/api/v1/production-hardening/admin/modules?role=' + encodeURIComponent(role));
        const jsonMods = await resMods.json();
        if (grid) {
          if (resMods.status === 200 && Array.isArray(jsonMods.data)) {
            grid.innerHTML = jsonMods.data.map(m => `
              <div class="p-2.5 rounded-lg bg-[#0d0919] border border-[#2a1f45]">
                <div class="flex justify-between items-center">
                  <span class="font-bold text-emerald-300">${m.moduleId}</span>
                  <span class="text-[9px] font-mono px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-200">${m.ownerRole}</span>
                </div>
                <div class="font-semibold text-white mt-0.5">${m.name}</div>
                <div class="text-[10px] text-zinc-400 mt-0.5">${m.description}</div>
              </div>
            `).join('');
          } else {
            grid.innerHTML = `<div class="col-span-3 p-3 rounded-lg bg-rose-950/40 border border-rose-500/40 text-rose-300">⛔ HTTP ${resMods.status}: ${jsonMods.message || 'Acceso denegado al panel administrativo para rol ' + role}</div>`;
          }
        }

        const entList = document.getElementById('ph-entities-list');
        const resEnt = await fetch('/api/v1/production-hardening/admin/entities?role=' + encodeURIComponent(role) + '&tenantId=STUDIO-LUX-01');
        const jsonEnt = await resEnt.json();
        if (entList) {
          if (resEnt.status === 200 && Array.isArray(jsonEnt.data)) {
            entList.innerHTML = jsonEnt.data.map(e => `
              <div class="p-1.5 rounded bg-[#140e24] flex justify-between items-center">
                <span><strong class="text-amber-300">${e.entityType}</strong> ${e.name} <span class="text-zinc-500 font-mono">(${e.id})</span></span>
                <span class="text-[10px] font-mono text-emerald-400">${e.status}</span>
              </div>
            `).join('');
          } else {
            entList.innerHTML = `<div class="text-rose-400">⛔ HTTP ${resEnt.status}: ${jsonEnt.message || 'Sin permisos para listar entidades'}</div>`;
          }
        }
      } catch (err) {
        console.error('Error Fase 101 UI:', err);
      }
    }

    async function createPhEntityUI() {
      const role = getSelectedPhRoleUI();
      const input = document.getElementById('ph-new-entity-name');
      const name = (input && input.value.trim()) || 'Entidad Prueba UI';
      const res = await fetch('/api/v1/production-hardening/admin/entities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          actor: { actorId: 'UI-' + role, role: role, tenantId: 'STUDIO-LUX-01', isAgeVerified18: true, kycApproved: true },
          operation: 'CREATE',
          entity: { id: 'ENT-' + Date.now(), entityType: 'USER', name: name, tenantId: 'GLOBAL' }
        })
      });
      const json = await res.json();
      if (res.status === 200) {
        if (input) input.value = '';
        await loadProductionHardeningOverviewUI();
        showSystemChatNotice('✅ Entidad creada y persistida por ' + role);
      } else {
        alert('⛔ HTTP ' + res.status + ': ' + json.message);
      }
    }

    async function executePhSuperAdminActionUI(action, resolutions) {
      const role = getSelectedPhRoleUI();
      const box = document.getElementById('ph-sa-action-result');
      const res = await fetch('/api/v1/production-hardening/super-admin/broadcast-governance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          actor: { actorId: 'UI-' + role, role: role, isAgeVerified18: true, kycApproved: true, mfaVerified: true, reauthenticated: true },
          action: action,
          resolutions: resolutions,
          confirmationToken: 'UI-CONF-82',
          justification: 'Prueba desde UI Fase 101'
        })
      });
      const json = await res.json();
      if (box) box.textContent = 'HTTP ' + res.status + ' -> ' + JSON.stringify(json, null, 2);
      await loadProductionHardeningOverviewUI();
    }

    async function restorePhBroadcastLockUI() {
      const role = getSelectedPhRoleUI();
      await executePhSuperAdminActionUI('broadcast.disable', []);
      await executePhSuperAdminActionUI('broadcast.resolution.disable', []);
      showSystemChatNotice('🔒 Flags restaurados a deshabilitado (solicitud de ' + role + ').');
    }

    async function loadPhMatrixAndAuditUI() {
      const role = getSelectedPhRoleUI();
      const tbody = document.getElementById('ph-matrix-body');
      const auditBox = document.getElementById('ph-audit-list');
      const resM = await fetch('/api/v1/production-hardening/roles/matrix');
      const jsonM = await resM.json();
      if (tbody && jsonM.status === 'ok') {
        tbody.innerHTML = jsonM.data.map(r => `
          <tr>
            <td class="p-1.5 font-semibold text-white">${r.capability}</td>
            <td class="p-1.5">${r.VIEWER}</td>
            <td class="p-1.5">${r.MODEL}</td>
            <td class="p-1.5">${r.STUDIO}</td>
            <td class="p-1.5">${r.MODERATOR}</td>
            <td class="p-1.5">${r.ADMIN}</td>
            <td class="p-1.5 font-bold text-emerald-300">${r.SUPER_ADMIN}</td>
          </tr>
        `).join('');
      }
      const resA = await fetch('/api/v1/production-hardening/audit-trail?role=' + encodeURIComponent(role));
      const jsonA = await resA.json();
      if (auditBox) {
        if (resA.status === 200 && Array.isArray(jsonA.data)) {
          auditBox.innerHTML = jsonA.data.slice(0, 10).map(a => `<div>[${a.timestamp}] <strong>${a.actorRole}</strong> ${a.action} -> ${a.outcome}</div>`).join('') || '<div>Sin eventos aún.</div>';
        } else {
          auditBox.innerHTML = `<div class="text-rose-400">⛔ HTTP ${resA.status}: ${jsonA.message}</div>`;
        }
      }
    }

    async function askPhCopilotUI() {
      const role = getSelectedPhRoleUI();
      const inp = document.getElementById('ph-copilot-input');
      const out = document.getElementById('ph-copilot-output');
      const query = (inp && inp.value.trim()) || 'Revisa la matriz de roles';
      const res = await fetch('/api/v1/production-hardening/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: query, role: role, actorId: 'UI-' + role })
      });
      const json = await res.json();
      if (out) out.textContent = (res.status === 200 ? '✅ ' : '⛔ HTTP ' + res.status + ': ') + (json.message || json.data?.response);
    }

    async function runPh32ScenariosUI() {
      switchView('production-hardening');
      await loadProductionHardeningOverviewUI();
      const term = document.getElementById('ph-demo-terminal');
      if (!term) return;
      term.textContent = '🛡️ Ejecutando Laboratorio de 32 Escenarios por Rol (Fase 101)...\\n';
      const res = await fetch('/api/v1/production-hardening/demonstration', { method: 'POST' });
      const json = await res.json();
      if (json.status === 'ok') {
        term.textContent = JSON.stringify(json.data, null, 2);
        showSystemChatNotice('🛡️ Laboratorio Fase 101 aprobado: 32/32 escenarios por rol y flags restaurados.');
      }
    }

    async function runCreatorProfileDemoUI() {"""

if "loadProductionHardeningOverviewUI" not in html:
    assert js_marker in html, "js_marker not found"
    html = html.replace(js_marker, js_new, 1)

with open('platform_showcase.html', 'w', encoding='utf-8') as f:
    f.write(html)

shutil.copyfile('platform_showcase.html', 'index.html')
print("Injected Fase 101 UI into platform_showcase.html and synced index.html")
