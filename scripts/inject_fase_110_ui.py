from pathlib import Path
import shutil

ROOT = Path(r"d:/proyectos/webcams")
ps_path = ROOT / "platform_showcase.html"
idx_path = ROOT / "index.html"
html = ps_path.read_text(encoding="utf-8")

opt_anchor = '<option value="broadcast-studio">🎥 AI Broadcast Studio, OBS &amp; Quality Control 90.0 (Fase 109)</option>'
opt_new = opt_anchor + '\n          <option value="creator-workspace">🧩 Creator Streaming Workspace &amp; Overlays 91.0 (Fase 110)</option>'
if 'value="creator-workspace"' not in html:
    assert opt_anchor in html, "Select option anchor missing"
    html = html.replace(opt_anchor, opt_new, 1)

btn_anchor = """          <button id="btn-studio-shortcut-broadcast-studio" onclick="switchView('broadcast-studio'); loadBroadcastStudioOverviewUI();" class="px-3.5 py-2 rounded-xl bg-fuchsia-700 hover:bg-fuchsia-600 border border-fuchsia-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            🎥 BROADCAST STUDIO (90.0)
          </button>"""
btn_new = btn_anchor + """
          <button id="btn-studio-shortcut-creator-workspace" onclick="switchView('creator-workspace'); loadCreatorWorkspaceOverviewUI();" class="px-3.5 py-2 rounded-xl bg-indigo-700 hover:bg-indigo-600 border border-indigo-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            🧩 WORKSPACE &amp; OVERLAYS (91.0)
          </button>"""
if "btn-studio-shortcut-creator-workspace" not in html:
    assert btn_anchor in html, "Studio shortcut anchor missing"
    html = html.replace(btn_anchor, btn_new, 1)

tool_anchor = """      if (viewName === 'broadcast-studio' && typeof loadBroadcastStudioOverviewUI === 'function') {
        loadBroadcastStudioOverviewUI();
      }"""
tool_new = tool_anchor + """
      if (viewName === 'creator-workspace' && typeof loadCreatorWorkspaceOverviewUI === 'function') {
        loadCreatorWorkspaceOverviewUI();
      }"""
if "viewName === 'creator-workspace'" not in html:
    assert tool_anchor in html, "handlePlatformTool anchor missing"
    html = html.replace(tool_anchor, tool_new, 1)

sec_anchor = "    <!-- FASE 97: ROOM COMMERCE DRAWER ADAPTABLE (COMPATIBLE CON MINI-PLAYER FLOTANTE) -->"
sec_html = """    <!-- FASE 110: CREATOR STREAMING WORKSPACE & INTERACTIVE OVERLAY CENTER 91.0 -->
    <section id="view-creator-workspace" class="hidden min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-6 md:p-8 overflow-x-hidden">
      <div class="max-w-7xl mx-auto space-y-6">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-slate-900/90 border border-indigo-500/30 rounded-2xl p-5 shadow-xl">
          <div>
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-400/30 text-indigo-300 text-xs font-semibold mb-2">
              FASE 110 • CREATOR STREAMING WORKSPACE &amp; OVERLAYS 91.0
            </div>
            <h2 class="text-2xl md:text-3xl font-black tracking-tight text-white">Workspace Unificado, Overlays Interactivos y Gobernanza por Rol</h2>
            <p class="text-xs sm:text-sm text-slate-400 mt-1">
              Separación real de módulos por rol, permisos granulares broadcast.manage_global / broadcast.security_lock, tope 1080p y overlays sanitizados.
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <select id="f110-role-select" onchange="loadCreatorWorkspaceOverviewUI()" class="px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs font-semibold text-white">
              <option value="SUPER_ADMIN">SUPER_ADMIN</option>
              <option value="ADMIN">ADMIN</option>
              <option value="MODEL">MODEL</option>
              <option value="STUDIO">STUDIO</option>
              <option value="MODERATOR">MODERATOR</option>
              <option value="VIEWER">VIEWER</option>
            </select>
            <button id="f110-btn-run-demo" onclick="runCreatorWorkspaceDemoUI()" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white shadow cursor-pointer">
              ▶ Ejecutar Lab 12/12
            </button>
          </div>
        </div>

        <div id="f110-kpi-grid" class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div class="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
            <div class="text-xs text-slate-400">Módulos del Rol</div>
            <div id="f110-kpi-modules" class="text-xs font-bold text-indigo-300 mt-1 break-words">--</div>
          </div>
          <div class="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
            <div class="text-xs text-slate-400">Overlays / Escenas</div>
            <div id="f110-kpi-overlays" class="text-xl font-black text-white mt-1">--</div>
          </div>
          <div class="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
            <div class="text-xs text-slate-400">Security Lock</div>
            <div id="f110-kpi-lock" class="text-xl font-black text-amber-300 mt-1">--</div>
          </div>
          <div class="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
            <div class="text-xs text-slate-400">Política Emisión</div>
            <div id="f110-kpi-gov" class="text-xs font-bold text-emerald-300 mt-2 break-words">broadcastEnabled=false • 1080p</div>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div class="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
            <h3 class="text-base font-bold text-white">Editor Seguro de Overlays Interactivos</h3>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input id="f110-ovl-title" type="text" value="Meta VIP Noche" class="px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white" />
              <select id="f110-ovl-type" class="px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white">
                <option value="TIP_GOAL">TIP_GOAL</option>
                <option value="ALERT_BOX">ALERT_BOX</option>
                <option value="TOP_SUPPORTERS">TOP_SUPPORTERS</option>
                <option value="COUNTDOWN">COUNTDOWN</option>
              </select>
            </div>
            <button id="f110-btn-save-ovl" onclick="saveCreatorWorkspaceOverlayUI()" class="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white cursor-pointer">
              + Guardar Overlay
            </button>
          </div>
          <div class="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-3">
            <h3 class="text-base font-bold text-white">Salida Workspace &amp; Lab 12/12</h3>
            <pre id="f110-demo-terminal" class="bg-slate-950 border border-slate-800 rounded-xl p-3 text-[11px] leading-relaxed text-indigo-300 overflow-x-auto max-h-72 overflow-y-auto whitespace-pre-wrap break-words">Listo para ejecutar Creator Workspace 91.0...</pre>
          </div>
        </div>
      </div>
    </section>

"""
if 'id="view-creator-workspace"' not in html:
    assert sec_anchor in html, "Section anchor missing"
    html = html.replace(sec_anchor, sec_html + sec_anchor, 1)

js_anchor = "    async function runCreatorProfileDemoUI() {"
js_block = """    async function loadCreatorWorkspaceOverviewUI() {
      const role = document.getElementById('f110-role-select')?.value || 'SUPER_ADMIN';
      try {
        const res = await fetch(`/api/v1/creator-workspace/overview?role=${encodeURIComponent(role)}&userId=UI-${role}`);
        const json = await res.json();
        if (json.data) {
          const d = json.data;
          const elM = document.getElementById('f110-kpi-modules');
          const elO = document.getElementById('f110-kpi-overlays');
          const elL = document.getElementById('f110-kpi-lock');
          const elG = document.getElementById('f110-kpi-gov');
          if (elM) elM.textContent = (d.roleAccess?.modules || []).join(', ');
          if (elO) elO.textContent = `${d.overlaysCount} / ${d.scenesCount}`;
          if (elL) elL.textContent = d.policy?.securityLockActive ? 'LOCKED' : 'UNLOCKED';
          if (elG && d.policy) elG.textContent = `broadcastEnabled=${d.policy.broadcastEnabled} • ${d.policy.maxResolution}`;
        }
      } catch (e) {
        const term = document.getElementById('f110-demo-terminal');
        if (term) term.textContent = `Error: ${e.message}`;
      }
    }

    async function saveCreatorWorkspaceOverlayUI() {
      const role = document.getElementById('f110-role-select')?.value || 'MODEL';
      const title = document.getElementById('f110-ovl-title')?.value || 'Meta VIP';
      const type = document.getElementById('f110-ovl-type')?.value || 'TIP_GOAL';
      const actor = { userId: role === 'MODEL' ? 'model-valeria' : `UI-${role}`, role };
      const res = await fetch('/api/v1/creator-workspace/overlays', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actor, modelId: 'model-valeria', type, title, targetTokens: 500 })
      });
      const json = await res.json();
      const term = document.getElementById('f110-demo-terminal');
      if (term) term.textContent = JSON.stringify(json, null, 2);
      await loadCreatorWorkspaceOverviewUI();
    }

    async function runCreatorWorkspaceDemoUI() {
      const term = document.getElementById('f110-demo-terminal');
      if (term) term.textContent = 'Ejecutando laboratorio 12/12 de Fase 110...';
      const res = await fetch('/api/v1/creator-workspace/demonstration', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });
      const json = await res.json();
      if (term) term.textContent = JSON.stringify(json.data || json, null, 2);
      await loadCreatorWorkspaceOverviewUI();
    }

"""
if "function loadCreatorWorkspaceOverviewUI" not in html:
    assert js_anchor in html, "JS anchor missing"
    html = html.replace(js_anchor, js_block + js_anchor, 1)

ps_path.write_text(html, encoding="utf-8")
shutil.copyfile(ps_path, idx_path)
print("INJECT_FASE_110_UI_OK")
