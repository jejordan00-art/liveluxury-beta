from pathlib import Path
import shutil

ROOT = Path(r"d:/proyectos/webcams")
ps_path = ROOT / "platform_showcase.html"
idx_path = ROOT / "index.html"
html = ps_path.read_text(encoding="utf-8")

# 1. Inject 2026 Design System CSS tokens & reduced-motion guard once in <head>
ds_style = """  <style id="f110-design-system-2026">
    :root {
      --ds-bg-graphite: #0b0d13;
      --ds-surface-elevated: #131722;
      --ds-surface-muted: #1a2030;
      --ds-accent-violet: #7c3aed;
      --ds-accent-indigo: #6366f1;
      --ds-warm-neutral: #f59e0b;
      --ds-border-subtle: rgba(148, 163, 184, 0.16);
    }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after {
        animation-duration: 0.01ms !important;
        transition-duration: 0.01ms !important;
      }
    }
  </style>"""
if 'id="f110-design-system-2026"' not in html:
    assert "</head>" in html, "</head> missing"
    html = html.replace("</head>", ds_style + "\n</head>", 1)

# 2. Replace #view-creator-workspace section with 3-column 2026 workspace
start_marker = "    <!-- FASE 110: CREATOR STREAMING WORKSPACE & INTERACTIVE OVERLAY CENTER 91.0 -->"
end_marker = "    <!-- FASE 97: ROOM COMMERCE DRAWER ADAPTABLE (COMPATIBLE CON MINI-PLAYER FLOTANTE) -->"
assert start_marker in html and end_marker in html, "Workspace markers missing"

new_section = """    <!-- FASE 110: CREATOR STREAMING WORKSPACE & INTERACTIVE OVERLAY CENTER 91.0 -->
    <section id="view-creator-workspace" class="hidden min-h-screen text-slate-100 p-4 sm:p-6 md:p-8 overflow-x-hidden" style="background: var(--ds-bg-graphite, #0b0d13);">
      <div class="max-w-7xl mx-auto space-y-5">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4 rounded-2xl p-5 border" style="background: var(--ds-surface-elevated, #131722); border-color: var(--ds-border-subtle);">
          <div>
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/15 border border-violet-400/30 text-violet-300 text-xs font-semibold mb-2">
              FASE 110 • NEXT-GEN WORKSPACE &amp; DESIGN SYSTEM 2026 (91.0)
            </div>
            <h2 class="text-2xl md:text-3xl font-black tracking-tight text-white">Creator Streaming Workspace, Escenas OBS y Capas</h2>
            <p class="text-xs sm:text-sm text-slate-400 mt-1">
              Estudio de 3 columnas con escenas persistentes, capas bloqueables, 8 plantillas originales, Browser Source protegido y gobierno por rol.
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <select id="f110-role-select" onchange="loadCreatorWorkspaceOverviewUI()" class="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-semibold text-white">
              <option value="SUPER_ADMIN">SUPER_ADMIN</option>
              <option value="ADMIN">ADMIN</option>
              <option value="MODEL">MODEL</option>
              <option value="STUDIO">STUDIO</option>
              <option value="MODERATOR">MODERATOR</option>
              <option value="VIEWER">VIEWER</option>
            </select>
            <button id="f110-btn-run-demo" onclick="runCreatorWorkspaceDemoUI()" class="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-xs font-bold text-white shadow cursor-pointer">
              ▶ Ejecutar Lab 16/16
            </button>
          </div>
        </div>

        <div id="f110-kpi-grid" class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div class="rounded-xl p-4 border" style="background: var(--ds-surface-elevated, #131722); border-color: var(--ds-border-subtle);">
            <div class="text-xs text-slate-400">Módulos del Rol</div>
            <div id="f110-kpi-modules" class="text-xs font-bold text-violet-300 mt-1 break-words">--</div>
          </div>
          <div class="rounded-xl p-4 border" style="background: var(--ds-surface-elevated, #131722); border-color: var(--ds-border-subtle);">
            <div class="text-xs text-slate-400">Capas / Escenas</div>
            <div id="f110-kpi-overlays" class="text-xl font-black text-white mt-1">--</div>
          </div>
          <div class="rounded-xl p-4 border" style="background: var(--ds-surface-elevated, #131722); border-color: var(--ds-border-subtle);">
            <div class="text-xs text-slate-400">Security Lock</div>
            <div id="f110-kpi-lock" class="text-xl font-black text-amber-300 mt-1">--</div>
          </div>
          <div class="rounded-xl p-4 border" style="background: var(--ds-surface-elevated, #131722); border-color: var(--ds-border-subtle);">
            <div class="text-xs text-slate-400">Política Emisión</div>
            <div id="f110-kpi-gov" class="text-xs font-bold text-emerald-300 mt-2 break-words">broadcastEnabled=false • 1080p</div>
          </div>
        </div>

        <!-- 3-Column Studio Workspace -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <!-- Left: Scenes, Layers & Templates -->
          <div class="lg:col-span-3 rounded-2xl p-4 border space-y-4" style="background: var(--ds-surface-elevated, #131722); border-color: var(--ds-border-subtle);">
            <div class="flex items-center justify-between">
              <h3 class="text-sm font-bold text-white">Escenas &amp; Plantillas</h3>
              <button id="f110-btn-new-scene" onclick="createScene110UI()" class="px-2.5 py-1 rounded-lg bg-violet-600 hover:bg-violet-500 text-[11px] font-bold text-white cursor-pointer">+ Escena</button>
            </div>
            <select id="f110-templates-select" class="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white">
              <option value="tpl-nocturno">Nocturno premium</option>
              <option value="tpl-minimal">Elegante minimalista</option>
              <option value="tpl-violeta">Moderno violeta</option>
              <option value="tpl-calido">Natural y cálido</option>
              <option value="tpl-editorial">Editorial cinematográfico</option>
              <option value="tpl-neon-discreto">Neón discreto</option>
              <option value="tpl-estudio-pro">Estudio profesional</option>
              <option value="tpl-blank">Personalizable desde cero</option>
            </select>
            <div id="f110-scenes-list" class="space-y-1.5 text-xs"></div>
          </div>

          <!-- Center: Preview Canvas with Alignment Grid -->
          <div class="lg:col-span-5 rounded-2xl p-4 border space-y-3" style="background: var(--ds-surface-elevated, #131722); border-color: var(--ds-border-subtle);">
            <div class="flex items-center justify-between">
              <h3 class="text-sm font-bold text-white">Lienzo de Vista Previa Local (16:9)</h3>
              <span class="px-2 py-0.5 rounded bg-slate-800 text-[10px] font-semibold text-emerald-300">PREVISUALIZACIÓN • SIN EMISIÓN</span>
            </div>
            <div id="f110-preview-canvas" class="relative w-full aspect-video rounded-xl border border-slate-700/70 bg-slate-950 overflow-hidden p-3 flex flex-col justify-between" style="background-image: radial-gradient(rgba(148,163,184,0.18) 1px, transparent 1px); background-size: 18px 18px;">
              <div class="text-[11px] text-slate-400">Cuadrícula y guías activas • Tope máx: 1920x1080</div>
              <div id="f110-canvas-layers" class="space-y-1.5 text-xs"></div>
            </div>
            <div class="flex flex-wrap gap-2 text-xs">
              <button id="f110-btn-browser-source" onclick="generateBrowserSource110UI()" class="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold cursor-pointer">🔗 URL Browser Source</button>
              <button id="f110-btn-snapshot" onclick="saveSnapshot110UI()" class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-bold cursor-pointer">💾 Guardar Versión</button>
            </div>
          </div>

          <!-- Right: Properties & Terminal -->
          <div class="lg:col-span-4 rounded-2xl p-4 border space-y-3" style="background: var(--ds-surface-elevated, #131722); border-color: var(--ds-border-subtle);">
            <h3 class="text-sm font-bold text-white">Propiedades de Capa &amp; Diagnóstico</h3>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input id="f110-ovl-title" type="text" value="Meta VIP Noche" class="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white" />
              <select id="f110-ovl-type" class="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white">
                <option value="TIP_GOAL">TIP_GOAL</option>
                <option value="ALERT_BOX">ALERT_BOX</option>
                <option value="TOP_SUPPORTERS">TOP_SUPPORTERS</option>
                <option value="COUNTDOWN">COUNTDOWN</option>
              </select>
            </div>
            <button id="f110-btn-save-ovl" onclick="saveCreatorWorkspaceOverlayUI()" class="w-full px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white cursor-pointer">
              + Guardar Capa / Overlay
            </button>
            <pre id="f110-demo-terminal" class="bg-slate-950 border border-slate-800 rounded-xl p-3 text-[11px] leading-relaxed text-violet-300 overflow-x-auto max-h-56 overflow-y-auto whitespace-pre-wrap break-words">Listo para ejecutar Creator Workspace 91.0...</pre>
          </div>
        </div>
      </div>
    </section>

"""
i1 = html.index(start_marker)
i2 = html.index(end_marker)
html = html[:i1] + new_section + html[i2:]

# 3. Update JS block to include createScene110UI, generateBrowserSource110UI, saveSnapshot110UI & populate #f110-scenes-list / #f110-canvas-layers
old_js_fn = "    async function runCreatorWorkspaceDemoUI() {"
extra_js = """    async function createScene110UI() {
      const role = document.getElementById('f110-role-select')?.value || 'MODEL';
      const templateId = document.getElementById('f110-templates-select')?.value || 'tpl-nocturno';
      const actor = { userId: role === 'MODEL' ? 'model-valeria' : `UI-${role}`, role };
      const res = await fetch('/api/v1/creator-workspace/scenes/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actor, modelId: 'model-valeria', name: `Escena ${templateId}`, templateId })
      });
      const json = await res.json();
      const term = document.getElementById('f110-demo-terminal');
      if (term) term.textContent = JSON.stringify(json, null, 2);
      await loadCreatorWorkspaceOverviewUI();
    }

    async function generateBrowserSource110UI() {
      const role = document.getElementById('f110-role-select')?.value || 'MODEL';
      const actor = { userId: role === 'MODEL' ? 'model-valeria' : `UI-${role}`, role };
      const res = await fetch('/api/v1/creator-workspace/browser-source', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actor, modelId: 'model-valeria' })
      });
      const json = await res.json();
      const term = document.getElementById('f110-demo-terminal');
      if (term) term.textContent = JSON.stringify(json, null, 2);
    }

    async function saveSnapshot110UI() {
      const role = document.getElementById('f110-role-select')?.value || 'MODEL';
      const actor = { userId: role === 'MODEL' ? 'model-valeria' : `UI-${role}`, role };
      const res = await fetch('/api/v1/creator-workspace/snapshots', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actor, modelId: 'model-valeria', note: 'Guardado manual UI' })
      });
      const json = await res.json();
      const term = document.getElementById('f110-demo-terminal');
      if (term) term.textContent = JSON.stringify(json, null, 2);
    }

"""
if "function createScene110UI" not in html:
    assert old_js_fn in html, "runCreatorWorkspaceDemoUI missing"
    html = html.replace(old_js_fn, extra_js + old_js_fn, 1)

ps_path.write_text(html, encoding="utf-8")
shutil.copyfile(ps_path, idx_path)
print("UPGRADED_FASE_110_UI_2026_OK")
