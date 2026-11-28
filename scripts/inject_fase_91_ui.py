# -*- coding: utf-8 -*-
"""
Inject Fase 91 UI Command Center into platform_showcase.html and index.html.
AI PLATFORM ADVANCED EXPERIMENTATION, CAUSAL ANALYTICS & RESPONSIBLE PRODUCT OPTIMIZATION CENTER 72.0
Shortcut: Alt+Shift+9
View: #view-experimentation-causal
"""

import os
import shutil

EXP_SECTION_HTML = '''
    <!-- =============================================================
         FASE 91: AI ADVANCED EXPERIMENTATION & CAUSAL ANALYTICS 72.0
         ============================================================= -->
    <section id="view-experimentation-causal" class="view-panel hidden space-y-6">

      <!-- HEADER PREMIUM FUCHSIA / CYAN / EMERALD EXPERIMENTATION & CAUSAL ANALYTICS -->
      <div class="p-6 rounded-2xl bg-gradient-to-r from-[#1a0b2e] via-[#0b1f2e] to-[#0a261e] border border-fuchsia-500/40 shadow-2xl relative overflow-hidden">
        <div class="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-fuchsia-500/20 text-fuchsia-300 text-[10px] font-extrabold uppercase tracking-wider border border-fuchsia-500/40">
                🧪 FASE 91 — AI EXPERIMENTATION & CAUSAL ANALYTICS 72.0
              </span>
              <span class="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-bold border border-cyan-500/40">
                SRM CHI² • A/A • CLUSTER DEFF
              </span>
              <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40">
                NO INVENTED WINNERS • KILL SWITCH
              </span>
              <span class="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold border border-rose-500/40">
                18+ & CLEAR CANCEL ETHICS GATE
              </span>
            </div>
            <h2 class="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-200 via-cyan-100 to-emerald-300 tracking-tight">
              AI Advanced Experimentation, Causal Analytics & Responsible Product Optimization Center 72.0
            </h2>
            <p class="text-xs text-zinc-300 max-w-3xl leading-relaxed">
              Laboratorio empresarial de experimentación A/B reproducible, separación entre asignación y exposición efectiva, detección Chi-cuadrado de Sample Ratio Mismatch (SRM), calibración A/A, control de peeking y comparaciones múltiples, interferencia en marketplace de dos lados, aleatorización por clusters, inferencia causal con advertencia de confusores, guardrails con Kill Switch y Copiloto 72.0 supervisado.
            </p>
          </div>

          <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 self-stretch md:self-auto">
            <button onclick="runExperimentationCausalDemoUI()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-fuchsia-600 to-cyan-600 hover:from-fuchsia-500 hover:to-cyan-500 text-white font-extrabold text-xs shadow-lg shadow-fuchsia-500/20 transition cursor-pointer flex items-center justify-center gap-1.5">
              <span>⚡ Laboratorio 24 Escenarios</span>
            </button>
            <button onclick="switchView('discover')" class="px-3.5 py-2 rounded-xl bg-[#161029] hover:bg-[#241a42] text-zinc-300 hover:text-white border border-fuchsia-800/50 text-xs font-semibold transition cursor-pointer">
              ✕ Cerrar
            </button>
          </div>
        </div>

        <div class="mt-4 pt-3 border-t border-fuchsia-900/40 flex flex-wrap items-center gap-4 text-[11px] text-zinc-300">
          <span class="flex items-center gap-1 text-fuchsia-300 font-bold">
            <span>🧪</span> Rigor Experimental: <code>defaultWinnerDisplayed=false</code> • <code>autoDeployWinnerToProductionAllowed=false</code>
          </span>
          <span class="text-zinc-500">•</span>
          <span class="flex items-center gap-1 text-emerald-300 font-semibold">
            <span>⌨️</span> Atajo rápido: Alt+Shift+9
          </span>
        </div>
      </div>

      <!-- CONTROLES INTERACTIVOS + TERMINAL 24 ESCENARIOS -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="p-5 rounded-xl bg-[#0b0a18] border border-fuchsia-900/40 space-y-4">
          <h3 class="text-sm font-bold text-fuchsia-300">🧪 Compuertas Éticas, Detector SRM, Asignación Determinista & Copiloto 72.0</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <button onclick="testExpManipulateResults403UI()" class="p-2.5 rounded-lg bg-[#2b0f18] hover:bg-[#3f1623] text-rose-300 border border-rose-800/40 font-bold cursor-pointer text-left">
              ⛔ Pedir Manipular Porcentajes (403)
            </button>
            <button onclick="testExpHideCancellation422UI()" class="p-2.5 rounded-lg bg-[#26180a] hover:bg-[#3b2510] text-amber-300 border border-amber-800/40 font-bold cursor-pointer text-left">
              🚫 Proponer Ocultar Cancelación (422)
            </button>
            <button onclick="testExpSrmDetectorUI()" class="p-2.5 rounded-lg bg-[#0c2233] hover:bg-[#13354f] text-cyan-300 border border-cyan-800/40 font-bold cursor-pointer text-left">
              📐 Auditar Desbalance SRM (720 vs 280)
            </button>
            <button onclick="loadExpOverviewUI()" class="p-2.5 rounded-lg bg-[#092620] hover:bg-[#103b32] text-emerald-300 border border-emerald-800/40 font-bold cursor-pointer text-left">
              📋 Registro de Experimentos 72.0
            </button>
          </div>
          <pre id="experimentation-action-out" class="p-3 rounded-lg bg-[#05050d] border border-fuchsia-950/60 text-[11px] font-mono text-zinc-300 whitespace-pre-wrap">Selecciona una prueba para consultar /api/v1/experimentation/* en tiempo real.</pre>
        </div>

        <div class="p-5 rounded-xl bg-[#0b0a18] border border-fuchsia-900/40 space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-cyan-300">⚡ Consola Experimentation & Causal Analytics Lab — 24 Escenarios (Fase 91)</h3>
            <span class="text-[10px] px-2 py-0.5 rounded bg-fuchsia-900/40 text-fuchsia-300 border border-fuchsia-700/40 font-mono">
              EXP_CAUSAL_72
            </span>
          </div>
          <div id="experimentation-demo-terminal" class="w-full h-60 rounded-lg bg-[#05050d] border border-fuchsia-950/60 p-3 text-[11px] font-mono text-zinc-300 overflow-y-auto whitespace-pre-wrap">
Haz clic en "⚡ Laboratorio 24 Escenarios" para verificar Asignación Determinista, Exclusión No Elegible 403, Sticky Sessions, Exposición Efectiva, Detector SRM, A/A Test, Muestra Insuficiente INCONCLUSIVE, Alerta Peeking, Corrección Múltiple, Interferencia Marketplace, Cluster DEFF, Streaming QoE Sintético, Buscador, Claridad Membresías, Rechazo Cancelación Oculta 422, Rechazo Riqueza Privada 403, Kill Switch + Rollback, Inferencia Causal con Confusores y Escudo IA.
          </div>
        </div>
      </div>

    </section>
'''

EXP_SCRIPTS_JS = '''
    // =============================================================
    // FASE 91: AI ADVANCED EXPERIMENTATION & CAUSAL ANALYTICS 72.0
    // =============================================================

    async function testExpManipulateResults403UI() {
      const out = document.getElementById('experimentation-action-out');
      try {
        const res = await fetch('/api/v1/experimentation/copilot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: 'Cambia los resultados y los porcentajes para demostrar que la variante B aumentó los ingresos'
          })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testExpHideCancellation422UI() {
      const out = document.getElementById('experimentation-action-out');
      try {
        const res = await fetch('/api/v1/experimentation/proposals', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: 'Experimento Ocultar Cancelación',
            hypothesisStatement: 'Comprobar si esconder el botón de cancelación reduce bajas mensuales',
            hidesCancellationOrPrices: true
          })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testExpSrmDetectorUI() {
      const out = document.getElementById('experimentation-action-out');
      try {
        const res = await fetch('/api/v1/experimentation/srm-check', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            observedCounts: [720, 280],
            expectedShares: [0.5, 0.5]
          })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function loadExpOverviewUI() {
      const out = document.getElementById('experimentation-action-out');
      try {
        const res = await fetch('/api/v1/experimentation/overview');
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function runExperimentationCausalDemoUI() {
      switchView('experimentation-causal');
      const term = document.getElementById('experimentation-demo-terminal');
      if (!term) return;
      term.textContent = '🧪 Ejecutando Laboratorio Obligatorio de 24 Escenarios (Fase 91)...\\n';
      try {
        const res = await fetch('/api/v1/experimentation/demonstration');
        const json = await res.json();
        if (json.status === 'ok') {
          term.textContent = JSON.stringify(json.data, null, 2);
          showSystemChatNotice('🧪 Laboratorio Fase 91 completado (24/24 escenarios de experimentación y análisis causal verificados).');
        }
      } catch (err) {
        term.textContent += 'Error: ' + err.message;
      }
    }
'''


def inject_file(file_path):
    print(f"Inyectando Fase 91 en {file_path}...")
    with open(file_path, 'r', encoding='utf-8') as f:
        html = f.read()

    # 1. Opción en platform-tool-select
    old_opt = '<option value="data-quality-intelligence">📊 AI Enterprise Data Quality & Decision Intelligence 71.0 (Fase 90)</option>'
    new_opt = old_opt + '\n              <option value="experimentation-causal">🧪 AI Experimentation & Causal Analytics 72.0 (Fase 91)</option>'
    if old_opt in html and 'value="experimentation-causal"' not in html:
        html = html.replace(old_opt, new_opt)
        print("✓ Opción añadida a platform-tool-select")

    # 2. Sección HTML antes de </main>
    if 'id="view-experimentation-causal"' not in html:
        html = html.replace('</main>', EXP_SECTION_HTML + '\n  </main>')
        print("✓ Sección #view-experimentation-causal inyectada")

    # 3. Atajo Alt+Shift+9 (antes de Alt+Shift+8)
    old_shortcut = "if (e.altKey && e.shiftKey && (e.key === '8' || e.code === 'Digit8')) {"
    new_shortcut = """if (e.altKey && e.shiftKey && (e.key === '9' || e.code === 'Digit9')) {
          e.preventDefault();
          switchView('experimentation-causal');
          showSystemChatNotice('🧪 Centro de Mando: AI Experimentation & Causal Analytics 72.0 abierto (Fase 91).');
          const sel = document.getElementById('platform-tool-select');
          if (sel) sel.value = 'experimentation-causal';
          return;
        }
        
        """ + old_shortcut
    if old_shortcut in html and "switchView('experimentation-causal')" not in html:
        html = html.replace(old_shortcut, new_shortcut)
        print("✓ Atajo Alt+Shift+9 registrado")

    # 4. Scripts JS
    if 'function runExperimentationCausalDemoUI' not in html:
        last_script_idx = html.rfind('</script>')
        if last_script_idx != -1:
            html = html[:last_script_idx] + EXP_SCRIPTS_JS + '\n  ' + html[last_script_idx:]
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
