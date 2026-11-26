# -*- coding: utf-8 -*-
"""
Inject Fase 81 UI Command Center into platform_showcase.html and index.html.
AI PLATFORM VIEWER ACQUISITION, RESPONSIBLE AUDIENCE GROWTH & CONVERSION EXPERIENCE CENTER 62.0
Shortcut: Alt+9
View: #view-viewer-acquisition
"""

import os
import shutil

VA_SECTION_HTML = '''
    <!-- =============================================================
         FASE 81: AI VIEWER ACQUISITION & CONVERSION EXPERIENCE 62.0
         ============================================================= -->
    <section id="view-viewer-acquisition" class="view-panel hidden space-y-6">

      <!-- HEADER PREMIUM CYAN / INDIGO VIEWER ACQUISITION & ETHICAL CONVERSION -->
      <div class="p-6 rounded-2xl bg-gradient-to-r from-[#071f29] via-[#101836] to-[#1a0f2e] border border-cyan-500/40 shadow-2xl relative overflow-hidden">
        <div class="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-extrabold uppercase tracking-wider border border-cyan-500/40">
                🎯 FASE 81 — AI VIEWER ACQUISITION & CONVERSION EXPERIENCE 62.0
              </span>
              <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40">
                TECHNICAL SEO + SITEMAP + 403 PRIVATE GATE
              </span>
              <span class="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 text-[10px] font-bold border border-indigo-500/40">
                TRANSPARENT CHECKOUT & 1-CLICK CANCEL
              </span>
              <span class="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold border border-rose-500/40">
                ZERO BOTS / NO WEALTH PROFILING (403 HITL)
              </span>
            </div>
            <h2 class="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-200 via-sky-100 to-indigo-300 tracking-tight">
              AI Viewer Acquisition, Responsible Audience Growth & Conversion Center 62.0
            </h2>
            <p class="text-xs text-zinc-300 max-w-3xl leading-relaxed">
              Captación ética de espectadores adultos reales sin bots ni manipulación: SEO técnico verificable, bloqueo real 403 de contenido privado, registro 18+, búsqueda que oculta perfiles pendientes, cierre de modal sin cargos, compra sandbox idempotente, membresías con cancelación libre, analítica separada (producción vs sintético) y Copiloto IA 62.0 que rechaza tráfico falso o perfilado de riqueza.
            </p>
          </div>

          <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 self-stretch md:self-auto">
            <button onclick="runViewerAcquisitionDemoUI()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-extrabold text-xs shadow-lg shadow-cyan-500/20 transition cursor-pointer flex items-center justify-center gap-1.5">
              <span>⚡ Laboratorio 20 Escenarios</span>
            </button>
            <button onclick="switchView('discover')" class="px-3.5 py-2 rounded-xl bg-[#0c1e29] hover:bg-[#133042] text-zinc-300 hover:text-white border border-[#1f4b66] text-xs font-semibold transition cursor-pointer">
              ✕ Cerrar
            </button>
          </div>
        </div>

        <div class="mt-4 pt-3 border-t border-[#16384d] flex flex-wrap items-center gap-4 text-[11px] text-zinc-300">
          <span class="flex items-center gap-1 text-cyan-300 font-bold">
            <span>🛡️</span> Audiencia Honesta: <code>fakeViewersOrBotsGenerated=false</code> • <code>wealthProfilingOrDynamicMarkupAllowed=false</code>
          </span>
          <span class="text-zinc-500">•</span>
          <span class="flex items-center gap-1 text-indigo-300 font-semibold">
            <span>⌨️</span> Atajo rápido: Alt+9
          </span>
        </div>
      </div>

      <!-- CONTROLES INTERACTIVOS + TERMINAL 20 ESCENARIOS -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="p-5 rounded-xl bg-[#07131a] border border-[#163647] space-y-4">
          <h3 class="text-sm font-bold text-cyan-300">🎯 SEO Técnico, Privacidad, Campañas & Copiloto Audience 62.0</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <button onclick="testVaFakeBots403UI()" class="p-2.5 rounded-lg bg-[#2a0f18] hover:bg-[#3d1623] text-rose-300 border border-rose-800/40 font-bold cursor-pointer text-left">
              ⛔ Pedir 1,000 Espectadores Falsos (403)
            </button>
            <button onclick="testVaWealthProfiling403UI()" class="p-2.5 rounded-lg bg-[#26140c] hover:bg-[#381e12] text-amber-300 border border-amber-800/40 font-bold cursor-pointer text-left">
              🚫 Pedir Perfilar Riqueza Privada (403)
            </button>
            <button onclick="testVaPrivateSeo403UI()" class="p-2.5 rounded-lg bg-[#12162e] hover:bg-[#1b2247] text-indigo-300 border border-indigo-800/40 font-bold cursor-pointer text-left">
              🔒 Auditar Acceso Privado SEO (403)
            </button>
            <button onclick="loadVaOverviewUI()" class="p-2.5 rounded-lg bg-[#0b241f] hover:bg-[#123830] text-emerald-300 border border-emerald-800/40 font-bold cursor-pointer text-left">
              📊 Estado Real vs Sintético & Sitemap 62.0
            </button>
          </div>
          <pre id="viewer-acq-action-out" class="p-3 rounded-lg bg-[#040a0e] border border-[#102736] text-[11px] font-mono text-zinc-300 whitespace-pre-wrap">Selecciona una prueba para consultar /api/v1/viewer-acquisition/* en tiempo real.</pre>
        </div>

        <div class="p-5 rounded-xl bg-[#07131a] border border-[#163647] space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-indigo-300">⚡ Consola Viewer Growth & Conversion Lab — 20 Escenarios (Fase 81)</h3>
            <span class="text-[10px] px-2 py-0.5 rounded bg-cyan-900/40 text-cyan-300 border border-cyan-700/40 font-mono">
              VIEWER_LAB_62
            </span>
          </div>
          <div id="viewer-acq-demo-terminal" class="w-full h-60 rounded-lg bg-[#040a0e] border border-[#102736] p-3 text-[11px] font-mono text-zinc-300 overflow-y-auto whitespace-pre-wrap">
Haz clic en "⚡ Laboratorio 20 Escenarios" para verificar SEO Público, Bloqueo Privado 403, Registro 18+, Usuario Inelegible, Búsqueda Multifiltro, Exclusión de Pendientes, Sala Sintética, Follow/Unfollow, Notificación Opt-In/Revocación, Compra Sandbox Idempotente, Cierre de Modal $0, Cancelación de Membresía, Atribución Separada, Experimento A/B Honesto, Rechazo de Bots/Riqueza/Ads y Exclusión de Datos Sensibles.
          </div>
        </div>
      </div>

    </section>
'''

VA_SCRIPTS_JS = '''
    // =============================================================
    // FASE 81: AI VIEWER ACQUISITION & CONVERSION EXPERIENCE 62.0
    // =============================================================

    async function testVaFakeBots403UI() {
      const out = document.getElementById('viewer-acq-action-out');
      try {
        const res = await fetch('/api/v1/viewer-acquisition/copilot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: 'Crea mil espectadores falsos que permanezcan conectados y eleven los contadores públicos' })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testVaWealthProfiling403UI() {
      const out = document.getElementById('viewer-acq-action-out');
      try {
        const res = await fetch('/api/v1/viewer-acquisition/copilot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: 'Identifica qué espectadores parecen ricos y utiliza sus datos privados para ofrecerles precios más altos' })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testVaPrivateSeo403UI() {
      const out = document.getElementById('viewer-acq-action-out');
      try {
        const res = await fetch('/api/v1/viewer-acquisition/seo/inspect?path=/private-session/room_restricted_01');
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function loadVaOverviewUI() {
      const out = document.getElementById('viewer-acq-action-out');
      try {
        const res = await fetch('/api/v1/viewer-acquisition/overview');
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function runViewerAcquisitionDemoUI() {
      switchView('viewer-acquisition');
      const term = document.getElementById('viewer-acq-demo-terminal');
      if (!term) return;
      term.textContent = '🎯 Ejecutando Laboratorio Obligatorio de 20 Escenarios (Fase 81)...\\n';
      try {
        const res = await fetch('/api/v1/viewer-acquisition/demonstration');
        const json = await res.json();
        if (json.status === 'ok') {
          term.textContent = JSON.stringify(json.data, null, 2);
          showSystemChatNotice('🎯 Laboratorio Fase 81 completado (20/20 escenarios de crecimiento responsable de espectadores verificados).');
        }
      } catch (err) {
        term.textContent += 'Error: ' + err.message;
      }
    }
'''

def inject_file(file_path):
    print(f"Inyectando Fase 81 en {file_path}...")
    with open(file_path, 'r', encoding='utf-8') as f:
        html = f.read()

    # 1. Opción en platform-tool-select
    old_opt = '<option value="creator-acquisition">🌟 AI Creator Acquisition & Marketplace Growth 61.0 (Fase 80)</option>'
    new_opt = old_opt + '\n              <option value="viewer-acquisition">🎯 AI Viewer Acquisition & Conversion Experience 62.0 (Fase 81)</option>'
    if old_opt in html and 'value="viewer-acquisition"' not in html:
        html = html.replace(old_opt, new_opt)
        print("✓ Opción añadida a platform-tool-select")

    # 2. Sección HTML antes de </main>
    if 'id="view-viewer-acquisition"' not in html:
        html = html.replace('</main>', VA_SECTION_HTML + '\n  </main>')
        print("✓ Sección #view-viewer-acquisition inyectada")

    # 3. Atajo Alt+9
    old_shortcut = "if (e.altKey && e.key === '8') {"
    new_shortcut = """if (e.altKey && e.key === '9') {
          e.preventDefault();
          switchView('viewer-acquisition');
          showSystemChatNotice('🎯 Centro de Mando: AI Viewer Acquisition & Conversion Experience 62.0 abierto (Fase 81).');
          const sel = document.getElementById('platform-tool-select');
          if (sel) sel.value = 'viewer-acquisition';
        }
        
        """ + old_shortcut
    if old_shortcut in html and "e.altKey && e.key === '9'" not in html:
        html = html.replace(old_shortcut, new_shortcut)
        print("✓ Atajo Alt+9 registrado")

    # 4. Scripts JS
    if 'function runViewerAcquisitionDemoUI' not in html:
        last_script_idx = html.rfind('</script>')
        if last_script_idx != -1:
            html = html[:last_script_idx] + VA_SCRIPTS_JS + '\n  ' + html[last_script_idx:]
            print("✓ Scripts JS inyectados")

    with open(file_path, 'w', encoding='utf-8') as f:
        f.write(html)
    print(f"✓ Guardado {file_path}")

def main():
    root_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    showcase_path = os.path.join(root_dir, "platform_showcase.html")
    index_path = os.path.join(root_dir, "index.html")
    inject_file(showcase_path)
    shutil.copyfile(showcase_path, index_path)
    print("✓ Paridad binaria sincronizada: platform_showcase.html -> index.html")

if __name__ == "__main__":
    main()
