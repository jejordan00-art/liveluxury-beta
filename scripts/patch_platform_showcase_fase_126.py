from pathlib import Path

SHOWCASE_PATH = Path("d:/proyectos/webcams/platform_showcase.html")
INDEX_PATH = Path("d:/proyectos/webcams/index.html")

html = SHOWCASE_PATH.read_text(encoding="utf-8")

# 1. Update :root friendly 2026 palette tokens
OLD_DS = """  <style id="f110-design-system-2026">
    :root {
      --ds-bg-graphite: #0b0d13;
      --ds-surface-elevated: #131722;
      --ds-surface-muted: #1a2030;
      --ds-accent-violet: #7c3aed;
      --ds-accent-indigo: #6366f1;
      --ds-warm-neutral: #f59e0b;
      --ds-border-subtle: rgba(148, 163, 184, 0.16);
    }"""

NEW_DS = """  <style id="f110-design-system-2026">
    :root {
      --ds-bg-graphite: #101827;
      --ds-surface-elevated: #1B2638;
      --ds-surface-muted: #243149;
      --ds-accent-blue: #4385F5;
      --ds-accent-violet: #8765E8;
      --ds-accent-indigo: #4385F5;
      --ds-accent-teal: #29C7B8;
      --ds-text-primary: #F4F7FC;
      --ds-text-secondary: #B8C5D8;
      --ds-success: #35C98C;
      --ds-warm-neutral: #F5BE62;
      --ds-error: #F27785;
      --ds-border-subtle: rgba(184, 197, 216, 0.18);
    }"""

if "--ds-bg-graphite: #101827;" not in html:
    assert OLD_DS in html, "OLD_DS not found"
    html = html.replace(OLD_DS, NEW_DS, 1)

# 2. Enhance #view-creator-broadcast-125 with Studio 107.0 friendly controls
STUDIO_ANCHOR = "        <!-- Columna izquierda: Escenas OBS, Overlays y Widgets -->"
STUDIO_TOP_EXTRA = """        <!-- Barra de Navegación por Rol & Personalización Studio 107.0 (Fase 126) -->
        <div id="f126-role-nav" class="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span class="px-2.5 py-1 rounded-lg bg-[#243149] text-[#B8C5D8] font-semibold">Navegación por Rol:</span>
          <button onclick="switchView('creator-broadcast-125')" class="px-3 py-1.5 rounded-lg bg-[#4385F5] text-[#F4F7FC] font-semibold cursor-pointer">🎥 Mi Creator Studio</button>
          <button onclick="switchView('discovery-center')" class="px-3 py-1.5 rounded-lg bg-[#243149] hover:bg-[#2d3d5b] text-[#F4F7FC] font-semibold cursor-pointer">🔍 Descubrir</button>
          <button onclick="switchView('support-center')" class="px-3 py-1.5 rounded-lg bg-[#243149] hover:bg-[#2d3d5b] text-[#F4F7FC] font-semibold cursor-pointer">🛟 Soporte</button>
        </div>
        <div class="mt-3 flex flex-wrap items-center gap-2">
          <button id="f126-btn-save-layout" onclick="saveCreatorStudio126LayoutUI()" class="px-3 py-2 rounded-xl bg-[#4385F5] hover:bg-blue-500 text-[#F4F7FC] text-xs font-bold cursor-pointer">💾 Guardar Distribución</button>
          <button id="f126-btn-restore-layout" onclick="restoreCreatorStudio126LayoutUI()" class="px-3 py-2 rounded-xl bg-[#243149] hover:bg-slate-700 text-[#F4F7FC] text-xs font-bold cursor-pointer">↩️ Restaurar Diseño</button>
          <button id="f126-btn-hosting" onclick="loadCreatorStudio126HostingUI()" class="px-3 py-2 rounded-xl bg-[#29C7B8]/20 border border-[#29C7B8]/40 text-[#29C7B8] text-xs font-bold cursor-pointer">🌐 Hosting Gratuito &amp; Staging</button>
          <button id="f126-btn-save-preset" onclick="saveCreatorStudio126PresetUI()" class="px-3 py-2 rounded-xl bg-[#8765E8]/25 border border-[#8765E8]/40 text-[#F4F7FC] text-xs font-bold cursor-pointer">🎨 Guardar Preset 107.0</button>
        </div>
      </div>

      <!-- Layout 3 columnas en escritorio / apilado en móvil -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <!-- Columna izquierda: Escenas OBS, Overlays y Widgets -->"""

OLD_GRID_SPLIT = """      </div>

      <!-- Layout 3 columnas en escritorio / apilado en móvil -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <!-- Columna izquierda: Escenas OBS, Overlays y Widgets -->"""

if "f126-role-nav" not in html:
    assert OLD_GRID_SPLIT in html, "OLD_GRID_SPLIT not found"
    html = html.replace(OLD_GRID_SPLIT, STUDIO_TOP_EXTRA, 1)

# 3. Add Scene Create/Duplicate & Authorized Token Goal inside left column
LEFT_COL_ANCHOR = """          <div class="pt-3 border-t border-slate-800 space-y-2">
            <div class="text-xs text-slate-400">Escena Activa: <span id="f125-active-scene" class="text-fuchsia-300 font-bold">scene-main-cam</span></div>"""

LEFT_COL_NEW = """          <div class="pt-3 border-t border-slate-800 space-y-2">
            <div class="flex gap-1.5">
              <input id="f126-scene-name-input" type="text" placeholder="Nueva escena..." class="w-full rounded-lg bg-[#101827] border border-slate-700 px-2.5 py-1.5 text-xs text-[#F4F7FC]" />
              <button id="f126-btn-create-scene" onclick="createCreatorStudio126SceneUI()" class="px-2.5 py-1.5 rounded-lg bg-[#35C98C] text-[#101827] text-xs font-bold cursor-pointer">+</button>
            </div>
            <button id="f126-btn-dup-scene" onclick="duplicateCreatorStudio126SceneUI()" class="w-full px-3 py-1.5 rounded-lg bg-[#243149] hover:bg-slate-700 text-xs font-semibold text-[#F4F7FC] cursor-pointer">📑 Duplicar Escena Activa</button>
            <div class="rounded-xl bg-[#101827] border border-slate-800 p-2.5 space-y-1">
              <div class="flex justify-between text-[11px] text-[#B8C5D8]">
                <span>Meta Ledger Confirmada</span>
                <span id="f126-goal-text" class="text-[#35C98C] font-bold">0 / 500</span>
              </div>
              <div class="w-full h-2 rounded-full bg-[#243149] overflow-hidden">
                <div id="f126-goal-bar" class="h-full bg-[#35C98C]" style="width: 0%"></div>
              </div>
            </div>
            <div class="text-xs text-slate-400">Escena Activa: <span id="f125-active-scene" class="text-[#29C7B8] font-bold">scene-main-cam</span></div>"""

if "f126-scene-name-input" not in html:
    assert LEFT_COL_ANCHOR in html, "LEFT_COL_ANCHOR not found"
    html = html.replace(LEFT_COL_ANCHOR, LEFT_COL_NEW, 1)

# 4. Append Studio 107.0 JS helpers before loadInfraStreamingOverviewUI
JS_ANCHOR = "    async function loadInfraStreamingOverviewUI() {"
JS_126 = """    async function loadCreatorStudio126WorkspaceUI() {
      const actor = f125ActorPayload();
      const res = await fetch(`/api/v1/creator-broadcast-125/studio-107?role=${encodeURIComponent(actor.role)}&userId=${encodeURIComponent(actor.userId)}&modelId=${encodeURIComponent(actor.modelId)}`);
      const json = await res.json();
      const data = json.data || {};
      const navEl = document.getElementById('f126-role-nav');
      if (navEl && Array.isArray(data.roleNavigation)) {
        navEl.innerHTML = '<span class="px-2.5 py-1 rounded-lg bg-[#243149] text-[#B8C5D8] font-semibold">Rol ' + actor.role + ':</span>' +
          data.roleNavigation.map((n) => `<button onclick="switchView('${n.view}')" class="px-3 py-1.5 rounded-lg bg-[#4385F5]/20 border border-[#4385F5]/40 text-[#F4F7FC] font-semibold cursor-pointer">${n.label}</button>`).join('');
      }
      const goal = (data.widgets && data.widgets.tokenGoal) || (data.publicWidgets && data.publicWidgets.tokenGoal);
      if (goal) {
        const gt = document.getElementById('f126-goal-text');
        const gb = document.getElementById('f126-goal-bar');
        const pct = Math.min(100, Math.round((goal.currentTokens / Math.max(1, goal.targetTokens)) * 100));
        if (gt) gt.textContent = `${goal.currentTokens} / ${goal.targetTokens}`;
        if (gb) gb.style.width = `${pct}%`;
      }
      f125WriteLog('STUDIO_107_WORKSPACE', json);
    }

    async function saveCreatorStudio126LayoutUI() {
      const actor = f125ActorPayload();
      const panels = [
        { panelId: 'panel-scenes', title: 'Escenas & Capas OBS', zone: 'left', order: 1, widthCols: 3, minimized: false, maximized: false },
        { panelId: 'panel-preview', title: 'Vista Previa & Encuadre', zone: 'center', order: 2, widthCols: 6, minimized: false, maximized: false },
        { panelId: 'panel-widgets', title: 'Widgets & Copiloto', zone: 'right', order: 3, widthCols: 3, minimized: false, maximized: false },
      ];
      const res = await fetch('/api/v1/creator-broadcast-125/panels/save', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...actor, panels }),
      });
      f125WriteLog('SAVE_LAYOUT', await res.json());
    }

    async function restoreCreatorStudio126LayoutUI() {
      const actor = f125ActorPayload();
      const res = await fetch('/api/v1/creator-broadcast-125/panels/restore', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(actor),
      });
      f125WriteLog('RESTORE_LAYOUT', await res.json());
    }

    async function createCreatorStudio126SceneUI() {
      const actor = f125ActorPayload();
      const inp = document.getElementById('f126-scene-name-input');
      const name = inp ? inp.value : '';
      const res = await fetch('/api/v1/creator-broadcast-125/obs/scene/create', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...actor, name }),
      });
      const json = await res.json();
      if (res.ok && inp) inp.value = '';
      f125WriteLog('CREATE_SCENE', json);
    }

    async function duplicateCreatorStudio126SceneUI() {
      const actor = f125ActorPayload();
      const sEl = document.getElementById('f125-active-scene');
      const sceneId = sEl ? sEl.textContent.trim() : 'scene-main-cam';
      const res = await fetch('/api/v1/creator-broadcast-125/obs/scene/duplicate', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...actor, sceneId }),
      });
      f125WriteLog('DUPLICATE_SCENE', await res.json());
    }

    async function saveCreatorStudio126PresetUI() {
      const actor = f125ActorPayload();
      const res = await fetch('/api/v1/creator-broadcast-125/preset/save', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...actor, name: 'Studio Friendly 107.0' }),
      });
      f125WriteLog('SAVE_PRESET', await res.json());
    }

    async function loadCreatorStudio126HostingUI() {
      const actor = f125ActorPayload();
      const res = await fetch(`/api/v1/creator-broadcast-125/free-hosting?role=${encodeURIComponent(actor.role)}`);
      f125WriteLog('FREE_HOSTING_EVAL', await res.json());
    }

""" + JS_ANCHOR

if "async function loadCreatorStudio126WorkspaceUI" not in html:
    assert JS_ANCHOR in html, "JS_ANCHOR not found"
    html = html.replace(JS_ANCHOR, JS_126, 1)

# Also trigger loadCreatorStudio126WorkspaceUI inside loadCreatorBroadcast125OverviewUI
OV_HOOK = "      f125WriteLog('OVERVIEW', json);"
if "loadCreatorStudio126WorkspaceUI" not in html.split("async function loadCreatorBroadcast125OverviewUI")[1][:1500]:
    html = html.replace(OV_HOOK, OV_HOOK + "\n      if (typeof loadCreatorStudio126WorkspaceUI === 'function') { loadCreatorStudio126WorkspaceUI(); }", 1)

SHOWCASE_PATH.write_text(html, encoding="utf-8")
INDEX_PATH.write_text(html, encoding="utf-8")
print("Patched platform_showcase.html and synced index.html for Fase 126.")
