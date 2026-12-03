from pathlib import Path
import shutil

ROOT = Path(r"d:/proyectos/webcams")
ps_path = ROOT / "platform_showcase.html"
idx_path = ROOT / "index.html"
html = ps_path.read_text(encoding="utf-8")

opt_anchor = '<option value="subscriptions-billing">👑 Subscriptions, VIP Memberships &amp; Billing 95.0 (Fase 114)</option>'
opt_new = opt_anchor + '\n          <option value="global-admin">🏛️ Global Admin Command Center &amp; Feature Flags 96.0 (Fase 115)</option>'
if 'value="global-admin"' not in html:
    assert opt_anchor in html, "Select option anchor missing"
    html = html.replace(opt_anchor, opt_new, 1)

btn_anchor = """          <button id="btn-studio-shortcut-subscriptions-billing" onclick="switchView('subscriptions-billing'); loadSubscriptionsBillingOverviewUI();" class="px-3.5 py-2 rounded-xl bg-purple-700 hover:bg-purple-600 border border-purple-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            👑 MEMBRESÍAS VIP (95.0)
          </button>"""
btn_new = btn_anchor + """
          <button id="btn-studio-shortcut-global-admin" onclick="switchView('global-admin'); loadGlobalAdminOverviewUI();" class="px-3.5 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 border border-slate-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            🏛️ ADMIN COMMAND (96.0)
          </button>"""
if "btn-studio-shortcut-global-admin" not in html:
    assert btn_anchor in html, "Studio shortcut anchor missing"
    html = html.replace(btn_anchor, btn_new, 1)

tool_anchor = """      if (viewName === 'subscriptions-billing' && typeof loadSubscriptionsBillingOverviewUI === 'function') {
        loadSubscriptionsBillingOverviewUI();
      }"""
tool_new = tool_anchor + """
      if (viewName === 'global-admin' && typeof loadGlobalAdminOverviewUI === 'function') {
        loadGlobalAdminOverviewUI();
      }"""
if "viewName === 'global-admin'" not in html:
    assert tool_anchor in html, "handlePlatformTool anchor missing"
    html = html.replace(tool_anchor, tool_new, 1)

sec_anchor = "    <!-- FASE 97: ROOM COMMERCE DRAWER ADAPTABLE (COMPATIBLE CON MINI-PLAYER FLOTANTE) -->"
sec_html = """    <!-- FASE 115: GLOBAL ADMINISTRATIVE COMMAND CENTER & FEATURE FLAGS 96.0 -->
    <section id="view-global-admin" class="hidden min-h-screen text-slate-100 p-4 sm:p-6 md:p-8 overflow-x-hidden" style="background: var(--ds-bg-graphite, #0b0d13);">
      <div class="max-w-7xl mx-auto space-y-6">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4 rounded-2xl p-5 border" style="background: var(--ds-surface-elevated, #131722); border-color: var(--ds-border-subtle);">
          <div>
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-400/30 text-indigo-300 text-xs font-semibold mb-2">
              FASE 115 • GLOBAL ADMIN COMMAND CENTER 96.0
            </div>
            <h2 class="text-2xl md:text-3xl font-black tracking-tight text-white">Registro Único de Módulos, Feature Flags y Gobierno de 6 Roles</h2>
            <p class="text-xs sm:text-sm text-slate-400 mt-1">
              Activación/desactivación real de módulos con validación de dependencias, broadcast.manage_global, security_lock exclusivo SUPER_ADMIN y auditoría.
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <select id="f115-role-select" onchange="loadGlobalAdminOverviewUI()" class="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-semibold text-white">
              <option value="ADMIN">ADMIN</option>
              <option value="SUPER_ADMIN">SUPER_ADMIN</option>
              <option value="MODERATOR">MODERATOR</option>
              <option value="STUDIO">STUDIO</option>
              <option value="MODEL">MODEL</option>
              <option value="VIEWER">VIEWER</option>
            </select>
            <button id="f115-btn-run-demo" onclick="runGlobalAdminDemoUI()" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white shadow cursor-pointer">
              ▶ Ejecutar Lab 12/12
            </button>
          </div>
        </div>

        <div id="f115-kpi-grid" class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div class="rounded-xl p-4 border" style="background: var(--ds-surface-elevated, #131722); border-color: var(--ds-border-subtle);">
            <div class="text-xs text-slate-400">Módulos Activos / Total</div>
            <div id="f115-kpi-modules" class="text-xl font-black text-white mt-1">--</div>
          </div>
          <div class="rounded-xl p-4 border" style="background: var(--ds-surface-elevated, #131722); border-color: var(--ds-border-subtle);">
            <div class="text-xs text-slate-400">Bloqueados / Deshabilitados</div>
            <div id="f115-kpi-blocked" class="text-xl font-black text-amber-300 mt-1">--</div>
          </div>
          <div class="rounded-xl p-4 border" style="background: var(--ds-surface-elevated, #131722); border-color: var(--ds-border-subtle);">
            <div class="text-xs text-slate-400">Auditoría Admin</div>
            <div id="f115-kpi-audit" class="text-xl font-black text-indigo-300 mt-1">--</div>
          </div>
          <div class="rounded-xl p-4 border" style="background: var(--ds-surface-elevated, #131722); border-color: var(--ds-border-subtle);">
            <div class="text-xs text-slate-400">Gobierno Emisión</div>
            <div id="f115-kpi-gov" class="text-xs font-bold text-emerald-300 mt-2 break-words">broadcastEnabled=false • 1080p</div>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div class="rounded-2xl p-5 border space-y-3" style="background: var(--ds-surface-elevated, #131722); border-color: var(--ds-border-subtle);">
            <h3 class="text-base font-bold text-white">Enterprise Module Registry &amp; Feature Flags</h3>
            <div id="f115-modules-list" class="space-y-2 max-h-72 overflow-y-auto text-xs"></div>
          </div>
          <div class="rounded-2xl p-5 border space-y-3" style="background: var(--ds-surface-elevated, #131722); border-color: var(--ds-border-subtle);">
            <h3 class="text-base font-bold text-white">Auditoría, Salud &amp; Lab 12/12</h3>
            <pre id="f115-demo-terminal" class="bg-slate-950 border border-slate-800 rounded-xl p-3 text-[11px] leading-relaxed text-indigo-300 overflow-x-auto max-h-72 overflow-y-auto whitespace-pre-wrap break-words">Listo para ejecutar Global Admin Command Center 96.0...</pre>
          </div>
        </div>
      </div>
    </section>

"""
if 'id="view-global-admin"' not in html:
    assert sec_anchor in html, "Section anchor missing"
    html = html.replace(sec_anchor, sec_html + sec_anchor, 1)

js_anchor = "    async function runCreatorProfileDemoUI() {"
js_block = """    async function loadGlobalAdminOverviewUI() {
      const role = document.getElementById('f115-role-select')?.value || 'ADMIN';
      try {
        const [ovRes, modRes] = await Promise.all([
          fetch(`/api/v1/global-admin/overview?role=${encodeURIComponent(role)}&userId=UI-${role}`),
          fetch(`/api/v1/global-admin/modules?role=${encodeURIComponent(role)}&userId=UI-${role}`)
        ]);
        const ov = await ovRes.json();
        const mods = await modRes.json();
        if (ov.data && ov.data.metrics) {
          const m = ov.data.metrics;
          const elM = document.getElementById('f115-kpi-modules');
          const elB = document.getElementById('f115-kpi-blocked');
          const elA = document.getElementById('f115-kpi-audit');
          const elG = document.getElementById('f115-kpi-gov');
          if (elM) elM.textContent = `${m.enabledModules} / ${m.totalModules}`;
          if (elB) elB.textContent = `${m.blockedModules} bloq / ${m.disabledModules} off`;
          if (elA) elA.textContent = String(m.auditEntries);
          if (elG && ov.data.broadcastGovernance) {
            elG.textContent = `broadcastEnabled=${ov.data.broadcastGovernance.broadcastEnabled} • ${ov.data.broadcastGovernance.maxResolution}`;
          }
        }
        const listEl = document.getElementById('f115-modules-list');
        if (listEl) {
          if (Array.isArray(mods.data)) {
            listEl.innerHTML = mods.data.map(mod =>
              `<div class="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex flex-wrap items-center justify-between gap-2">` +
              `<div><span class="font-bold text-white">${mod.name}</span> <span class="text-slate-400">(${mod.requiredPermission})</span></div>` +
              `<div class="flex items-center gap-2"><span class="px-2 py-0.5 rounded text-[10px] font-bold ${mod.status === 'ENABLED' ? 'bg-emerald-500/20 text-emerald-300' : mod.status === 'BLOCKED' ? 'bg-rose-500/20 text-rose-300' : 'bg-slate-800 text-amber-300'}">${mod.status}</span>` +
              `<button data-mod-toggle="${mod.moduleId}" onclick="toggleModule115UI('${mod.moduleId}', ${mod.status !== 'ENABLED'})" class="px-2 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-[10px] font-bold text-white cursor-pointer">${mod.status === 'ENABLED' ? 'Deshabilitar' : 'Habilitar'}</button></div></div>`
            ).join('');
          } else {
            listEl.innerHTML = `<div class="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300">${mods.message || 'Acceso denegado (403) para este rol.'}</div>`;
          }
        }
      } catch (e) {
        const term = document.getElementById('f115-demo-terminal');
        if (term) term.textContent = `Error: ${e.message}`;
      }
    }

    async function toggleModule115UI(moduleId, enable) {
      const role = document.getElementById('f115-role-select')?.value || 'ADMIN';
      const res = await fetch('/api/v1/global-admin/modules/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actor: { userId: `UI-${role}`, role, explicitPermissions: ['broadcast.manage_global'] }, moduleId, enable, reason: 'UI Admin toggle' })
      });
      const json = await res.json();
      const term = document.getElementById('f115-demo-terminal');
      if (term) term.textContent = JSON.stringify(json, null, 2);
      await loadGlobalAdminOverviewUI();
    }

    async function runGlobalAdminDemoUI() {
      const term = document.getElementById('f115-demo-terminal');
      if (term) term.textContent = 'Ejecutando laboratorio 12/12 de Fase 115...';
      const res = await fetch('/api/v1/global-admin/demonstration', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });
      const json = await res.json();
      if (term) term.textContent = JSON.stringify(json.data || json, null, 2);
      await loadGlobalAdminOverviewUI();
    }

"""
if "function loadGlobalAdminOverviewUI" not in html:
    assert js_anchor in html, "JS anchor missing"
    html = html.replace(js_anchor, js_block + js_anchor, 1)

ps_path.write_text(html, encoding="utf-8")
shutil.copyfile(ps_path, idx_path)
print("INJECT_FASE_115_UI_OK")
