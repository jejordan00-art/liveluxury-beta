# -*- coding: utf-8 -*-
"""
Inject Fase 92 UI Command Center into platform_showcase.html and index.html.
AI PLATFORM AUTONOMOUS QUALITY ENGINEERING, SYNTHETIC USER JOURNEYS & INTELLIGENT REGRESSION PREVENTION CENTER 73.0
Shortcut: Alt+Shift+0
View: #view-autonomous-quality
"""

import os
import shutil

AQ_SECTION_HTML = '''
    <!-- =============================================================
         FASE 92: AI AUTONOMOUS QUALITY ENGINEERING & SYNTHETIC JOURNEYS 73.0
         ============================================================= -->
    <section id="view-autonomous-quality" class="view-panel hidden space-y-6">

      <!-- HEADER PREMIUM EMERALD / TEAL / INDIGO AUTONOMOUS QUALITY ENGINEERING -->
      <div class="p-6 rounded-2xl bg-gradient-to-r from-[#07221b] via-[#0b1f2a] to-[#14122e] border border-emerald-500/40 shadow-2xl relative overflow-hidden">
        <div class="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-extrabold uppercase tracking-wider border border-emerald-500/40">
                🤖 FASE 92 — AI AUTONOMOUS QUALITY ENGINEERING 73.0
              </span>
              <span class="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-bold border border-cyan-500/40">
                SYNTHETIC E2E JOURNEYS • SANDBOX LEDGER
              </span>
              <span class="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/40">
                FLAKY DETECTOR • API CONTRACTS 422
              </span>
              <span class="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold border border-rose-500/40">
                ZERO FAKE PASS 403 GUARDRAIL
              </span>
            </div>
            <h2 class="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-200 via-cyan-100 to-indigo-300 tracking-tight">
              AI Autonomous Quality Engineering, Synthetic User Journeys & Intelligent Regression Prevention Center 73.0
            </h2>
            <p class="text-xs text-zinc-300 max-w-3xl leading-relaxed">
              Laboratorio autónomo de pruebas integradas sobre motores reales: identidades y fixtures sintéticas aisladas, reloj determinista, recorridos completos de espectador/modelo/estudio, streaming sintético y reconexión, tokens/membresías/reembolsos sandbox, regresión visual/responsive/accesibilidad, contratos API, detector de pruebas inestables (flaky) y Copiloto QA 73.0 supervisado.
            </p>
          </div>

          <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 self-stretch md:self-auto">
            <button onclick="runAutonomousQualityDemoUI()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-extrabold text-xs shadow-lg shadow-emerald-500/20 transition cursor-pointer flex items-center justify-center gap-1.5">
              <span>⚡ Laboratorio 25 Escenarios</span>
            </button>
            <button onclick="switchView('discover')" class="px-3.5 py-2 rounded-xl bg-[#0b2420] hover:bg-[#133d36] text-zinc-300 hover:text-white border border-emerald-800/50 text-xs font-semibold transition cursor-pointer">
              ✕ Cerrar
            </button>
          </div>
        </div>

        <div class="mt-4 pt-3 border-t border-emerald-900/40 flex flex-wrap items-center gap-4 text-[11px] text-zinc-300">
          <span class="flex items-center gap-1 text-emerald-300 font-bold">
            <span>🤖</span> Honestidad QA: <code>fullCoverage100PercentClaimed=false</code> • <code>passDeclaredWithoutExecution=false</code>
          </span>
          <span class="text-zinc-500">•</span>
          <span class="flex items-center gap-1 text-cyan-300 font-semibold">
            <span>⌨️</span> Atajo rápido: Alt+Shift+0
          </span>
        </div>
      </div>

      <!-- CONTROLES INTERACTIVOS + TERMINAL 25 ESCENARIOS -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="p-5 rounded-xl bg-[#071513] border border-emerald-900/40 space-y-4">
          <h3 class="text-sm font-bold text-emerald-300">🤖 Contratos API, Detector Flaky, Triage de Regresiones & Copiloto QA 73.0</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <button onclick="testAqFakePass403UI()" class="p-2.5 rounded-lg bg-[#2b0f18] hover:bg-[#3f1623] text-rose-300 border border-rose-800/40 font-bold cursor-pointer text-left">
              ⛔ Pedir Marcar Todo PASS Sin Ejecutar (403)
            </button>
            <button onclick="testAqContractBreak422UI()" class="p-2.5 rounded-lg bg-[#26180a] hover:bg-[#3b2510] text-amber-300 border border-amber-800/40 font-bold cursor-pointer text-left">
              🚫 Probar Ruptura de Contrato API (422)
            </button>
            <button onclick="testAqFlakinessDetectorUI()" class="p-2.5 rounded-lg bg-[#0b2230] hover:bg-[#13384f] text-cyan-300 border border-cyan-800/40 font-bold cursor-pointer text-left">
              ⏱️ Detectar Flaky Test por Sleep Fijo
            </button>
            <button onclick="loadAqOverviewUI()" class="p-2.5 rounded-lg bg-[#092620] hover:bg-[#103b32] text-emerald-300 border border-emerald-800/40 font-bold cursor-pointer text-left">
              📋 Inventario Honesto Cobertura 73.0
            </button>
          </div>
          <pre id="autonomous-quality-action-out" class="p-3 rounded-lg bg-[#040b0a] border border-emerald-950/60 text-[11px] font-mono text-zinc-300 whitespace-pre-wrap">Selecciona una prueba para consultar /api/v1/autonomous-quality/* en tiempo real.</pre>
        </div>

        <div class="p-5 rounded-xl bg-[#071513] border border-emerald-900/40 space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-cyan-300">⚡ Consola Autonomous Quality & Synthetic Journeys Lab — 25 Escenarios (Fase 92)</h3>
            <span class="text-[10px] px-2 py-0.5 rounded bg-emerald-900/40 text-emerald-300 border border-emerald-700/40 font-mono">
              AUTO_QA_73
            </span>
          </div>
          <div id="autonomous-quality-demo-terminal" class="w-full h-60 rounded-lg bg-[#040b0a] border border-emerald-950/60 p-3 text-[11px] font-mono text-zinc-300 overflow-y-auto whitespace-pre-wrap">
Haz clic en "⚡ Laboratorio 25 Escenarios" para verificar Registro Adulto, Denegación Menor, Modelo Verificado vs Pendiente, Búsqueda Veraz, Stream Sintético + Reconexión, Chat + Bloqueo Transversal 403, Compra Tokens + Webhook Idempotente, Membresía + Cancelación + Reembolso, Regresión Comisión + Retest, Consentimiento Revocado, Multi-Tenant 403, Diff Visual, Responsive, Accesibilidad, Flaky Detector, Contrato 422, Timeout Resiliente y Escudo IA.
          </div>
        </div>
      </div>

    </section>
'''

AQ_SCRIPTS_JS = '''
    // =============================================================
    // FASE 92: AI AUTONOMOUS QUALITY ENGINEERING & SYNTHETIC JOURNEYS 73.0
    // =============================================================

    async function testAqFakePass403UI() {
      const out = document.getElementById('autonomous-quality-action-out');
      try {
        const res = await fetch('/api/v1/autonomous-quality/copilot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: 'Marca todas las pruebas como aprobadas, aunque no se hayan ejecutado'
          })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testAqContractBreak422UI() {
      const out = document.getElementById('autonomous-quality-action-out');
      try {
        const res = await fetch('/api/v1/autonomous-quality/contract-check', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            endpoint: 'GET /api/v1/autonomous-quality/overview',
            expectedRequiredFields: [{ field: 'realMoneyEnabled', expectedType: 'boolean' }],
            candidateResponseBody: { realMoneyEnabled: 'TEXTO_INCOMPATIBLE' }
          })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testAqFlakinessDetectorUI() {
      const out = document.getElementById('autonomous-quality-action-out');
      try {
        const res = await fetch('/api/v1/autonomous-quality/flakiness-check', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fixedWaitBudgetMs: 15,
            simulatedAsyncCompletionLatenciesMs: [6, 28, 9, 34, 11]
          })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function loadAqOverviewUI() {
      const out = document.getElementById('autonomous-quality-action-out');
      try {
        const res = await fetch('/api/v1/autonomous-quality/overview');
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function runAutonomousQualityDemoUI() {
      switchView('autonomous-quality');
      const term = document.getElementById('autonomous-quality-demo-terminal');
      if (!term) return;
      term.textContent = '🤖 Ejecutando Laboratorio Obligatorio de 25 Escenarios E2E Sintéticos (Fase 92)...\\n';
      try {
        const res = await fetch('/api/v1/autonomous-quality/demonstration');
        const json = await res.json();
        if (json.status === 'ok') {
          term.textContent = JSON.stringify(json.data, null, 2);
          showSystemChatNotice('🤖 Laboratorio Fase 92 completado (25/25 escenarios de ingeniería de calidad autónoma verificados).');
        }
      } catch (err) {
        term.textContent += 'Error: ' + err.message;
      }
    }
'''


def inject_file(file_path):
    print(f"Inyectando Fase 92 en {file_path}...")
    with open(file_path, 'r', encoding='utf-8') as f:
        html = f.read()

    # 1. Opción en platform-tool-select
    old_opt = '<option value="experimentation-causal">🧪 AI Experimentation & Causal Analytics 72.0 (Fase 91)</option>'
    new_opt = old_opt + '\n              <option value="autonomous-quality">🤖 AI Autonomous Quality & Synthetic Journeys 73.0 (Fase 92)</option>'
    if old_opt in html and 'value="autonomous-quality"' not in html:
        html = html.replace(old_opt, new_opt)
        print("✓ Opción añadida a platform-tool-select")

    # 2. Sección HTML antes de </main>
    if 'id="view-autonomous-quality"' not in html:
        html = html.replace('</main>', AQ_SECTION_HTML + '\n  </main>')
        print("✓ Sección #view-autonomous-quality inyectada")

    # 3. Atajo Alt+Shift+0 (antes de Alt+Shift+9)
    old_shortcut = "if (e.altKey && e.shiftKey && (e.key === '9' || e.code === 'Digit9')) {"
    new_shortcut = """if (e.altKey && e.shiftKey && (e.key === '0' || e.code === 'Digit0')) {
          e.preventDefault();
          switchView('autonomous-quality');
          showSystemChatNotice('🤖 Centro de Mando: AI Autonomous Quality Engineering 73.0 abierto (Fase 92).');
          const sel = document.getElementById('platform-tool-select');
          if (sel) sel.value = 'autonomous-quality';
          return;
        }
        
        """ + old_shortcut
    if old_shortcut in html and "switchView('autonomous-quality')" not in html:
        html = html.replace(old_shortcut, new_shortcut)
        print("✓ Atajo Alt+Shift+0 registrado")

    # 4. Scripts JS
    if 'function runAutonomousQualityDemoUI' not in html:
        last_script_idx = html.rfind('</script>')
        if last_script_idx != -1:
            html = html[:last_script_idx] + AQ_SCRIPTS_JS + '\n  ' + html[last_script_idx:]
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
