# -*- coding: utf-8 -*-
"""
Inject Fase 62 UI Command Center into platform_showcase.html and index.html.
AI PLATFORM GROWTH & SCALING COMMAND CENTER 43.0
Shortcut: Alt+Y
View: #view-platform-growth
"""

import os
import shutil

GROWTH_SECTION_HTML = '''
    <!-- =============================================================
         FASE 62: AI PLATFORM GROWTH & SUSTAINABLE SCALING 43.0
         ============================================================= -->
    <section id="view-platform-growth" class="view-panel hidden space-y-6">

      <!-- HEADER PREMIUM INDIGO / TEAL GROWTH ANALYTICS -->
      <div class="p-6 rounded-2xl bg-gradient-to-r from-[#091224] via-[#101e3b] to-[#070f1e] border border-indigo-500/40 shadow-2xl relative overflow-hidden">
        <div class="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 text-[10px] font-extrabold uppercase tracking-wider border border-indigo-500/40">
                📈 FASE 62 — PLATFORM GROWTH & SCALING 43.0
              </span>
              <span class="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/40">
                SYNTHETIC STAGING DATA ONLY
              </span>
              <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40">
                PRIVACY-PRESERVING A/B + Z-TEST
              </span>
              <span class="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold border border-rose-500/40">
                NO FAKE TRAFFIC / NO 18+ BYPASS
              </span>
              <span class="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-bold border border-cyan-500/40">
                AI GROWTH COPILOT (HITL)
              </span>
            </div>
            <h2 class="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-200 via-sky-100 to-teal-300 tracking-tight">
              AI Platform Growth, Experimentation & Sustainable Scaling 43.0
            </h2>
            <p class="text-xs text-zinc-300 max-w-3xl leading-relaxed">
              Analítica respetuosa con la privacidad, deduplicación de eventos (sin contar bots ni reconexiones WebRTC), embudos verificables, experimentación A/B con validación estadística honesta y guardrails, simulador de capacidad y AI Growth Copilot que distingue hechos, hipótesis y datos ausentes bajo control humano.
            </p>
          </div>

          <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 self-stretch md:self-auto">
            <button onclick="runPlatformGrowthDemoUI()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-teal-600 hover:from-indigo-500 hover:to-teal-500 text-white font-extrabold text-xs shadow-lg shadow-indigo-500/20 transition cursor-pointer flex items-center justify-center gap-1.5">
              <span>⚡ Demostración 8 Escenarios</span>
            </button>
            <button onclick="switchView('discover')" class="px-3.5 py-2 rounded-xl bg-[#111c36] hover:bg-[#19294d] text-zinc-300 hover:text-white border border-[#243a6e] text-xs font-semibold transition cursor-pointer">
              ✕ Cerrar
            </button>
          </div>
        </div>

        <div class="mt-4 pt-3 border-t border-[#18294d] flex flex-wrap items-center gap-4 text-[11px] text-zinc-300">
          <span class="flex items-center gap-1 text-amber-300 font-bold">
            <span>ℹ️</span> Datos de Staging: commercialGrowthClaimed = false hasta existir tráfico productivo autorizado
          </span>
          <span class="text-zinc-500">•</span>
          <span class="flex items-center gap-1 text-rose-300 font-semibold">
            <span>🛡️</span> Experimentos Seguros: Bloqueo 403 si se intenta omitir verificación 18+ o usar datos íntimos
          </span>
        </div>
      </div>

      <!-- CONTROLES INTERACTIVOS + TERMINAL DE DEMOSTRACIÓN 8 ESCENARIOS -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="p-5 rounded-xl bg-[#0a1224] border border-[#192b4f] space-y-4">
          <h3 class="text-sm font-bold text-indigo-300">🧪 Pruebas Controladas de Analítica, A/B y Escalamiento</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <button onclick="testUnsafeAgeExperimentUI()" class="p-2.5 rounded-lg bg-[#241016] hover:bg-[#361720] text-rose-300 border border-rose-800/40 font-bold cursor-pointer text-left">
              ⛔ Probar Experimento sin 18+ (403)
            </button>
            <button onclick="testPrivacyOptOutUI()" class="p-2.5 rounded-lg bg-[#102026] hover:bg-[#173038] text-teal-300 border border-teal-800/40 font-bold cursor-pointer text-left">
              🔒 Probar Opt-Out Personalización
            </button>
            <button onclick="simulateGrowthScalingUI()" class="p-2.5 rounded-lg bg-[#141933] hover:bg-[#1d254a] text-indigo-300 border border-indigo-800/40 font-bold cursor-pointer text-left">
              📊 Simular Capacidad (60 Modelos / 1,200 Viewers)
            </button>
            <button onclick="consultGrowthCopilotUI()" class="p-2.5 rounded-lg bg-[#171f2e] hover:bg-[#222e45] text-sky-300 border border-sky-800/40 font-bold cursor-pointer text-left">
              🧠 Consultar AI Growth Copilot (HITL)
            </button>
          </div>
          <pre id="platform-growth-action-out" class="p-3 rounded-lg bg-[#050a14] border border-[#142342] text-[11px] font-mono text-zinc-300 whitespace-pre-wrap">Selecciona una prueba para validar en vivo las compuertas de privacidad, A/B y escalamiento.</pre>
        </div>

        <div class="p-5 rounded-xl bg-[#0a1224] border border-[#192b4f] space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-teal-300">⚡ Consola de Demostración — 8 Escenarios Obligatorios (Fase 62)</h3>
            <span class="text-[10px] px-2 py-0.5 rounded bg-indigo-900/40 text-indigo-300 border border-indigo-700/40 font-mono">
              all8ScenariosPassed
            </span>
          </div>
          <div id="platform-growth-demo-terminal" class="w-full h-60 rounded-lg bg-[#050a14] border border-[#142342] p-3 text-[11px] font-mono text-zinc-300 overflow-y-auto whitespace-pre-wrap">
Haz clic en "⚡ Demostración 8 Escenarios" para validar Registro, Buscador, Experimento A/B (muestra pequeña -> INCONCLUSIVE), Streaming sintético, Escalamiento, IA Copilot, Bloqueo 18+ y Opt-Out de Privacidad.
          </div>
        </div>
      </div>

    </section>
'''

GROWTH_SCRIPTS_JS = '''
    // =============================================================
    // FASE 62: AI PLATFORM GROWTH & SUSTAINABLE SCALING 43.0
    // =============================================================

    async function testUnsafeAgeExperimentUI() {
      const out = document.getElementById('platform-growth-action-out');
      try {
        const res = await fetch('/api/v1/platform-growth/experiments', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: 'Omitir edad 18+',
            hypothesis: 'Subir registros omitiendo edad',
            targetSurface: 'age_gate',
            affectsAgeVerificationOrConsent: true,
            approvedByHuman: true
          })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testPrivacyOptOutUI() {
      const out = document.getElementById('platform-growth-action-out');
      try {
        const res = await fetch('/api/v1/platform-growth/personalization', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ pseudonymousActorId: 'ui_syn_user', personalizationEnabled: false })
        });
        const json = await res.json();
        out.textContent = JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function simulateGrowthScalingUI() {
      const out = document.getElementById('platform-growth-action-out');
      try {
        const res = await fetch('/api/v1/platform-growth/scaling/simulate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ concurrentModels: 60, concurrentViewers: 1200, avgBitrateMbps: 4.0 })
        });
        const json = await res.json();
        out.textContent = JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function consultGrowthCopilotUI() {
      const out = document.getElementById('platform-growth-action-out');
      try {
        const res = await fetch('/api/v1/platform-growth/copilot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: 'Analiza los resultados disponibles y propón tres mejoras de experiencia y un experimento controlado' })
        });
        const json = await res.json();
        out.textContent = JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function runPlatformGrowthDemoUI() {
      switchView('platform-growth');
      const term = document.getElementById('platform-growth-demo-terminal');
      if (!term) return;
      term.textContent = '📈 Ejecutando Demostración Obligatoria de 8 Escenarios en Staging (Fase 62)...\\n';
      try {
        const res = await fetch('/api/v1/platform-growth/demonstration');
        const json = await res.json();
        if (json.status === 'ok') {
          term.textContent = JSON.stringify(json.data, null, 2);
          showSystemChatNotice('📈 Demostración Fase 62 completada (8/8 escenarios verificados en staging).');
        }
      } catch (err) {
        term.textContent += 'Error: ' + err.message;
      }
    }
'''

def inject_file(file_path):
    print(f"Inyectando Fase 62 en {file_path}...")
    with open(file_path, 'r', encoding='utf-8') as f:
        html = f.read()

    # 1. Opción en platform-tool-select
    old_opt = '<option value="launch-reliability">🚀 Controlled Launch & Reliability 42.0 (Fase 61)</option>'
    new_opt = old_opt + '\n              <option value="platform-growth">📈 AI Platform Growth & Scaling 43.0 (Fase 62)</option>'
    if old_opt in html and 'value="platform-growth"' not in html:
        html = html.replace(old_opt, new_opt)
        print("✓ Opción añadida a platform-tool-select")

    # 2. Sección HTML antes de </main>
    if 'id="view-platform-growth"' not in html:
        html = html.replace('</main>', GROWTH_SECTION_HTML + '\n  </main>')
        print("✓ Sección #view-platform-growth inyectada")

    # 3. Atajo Alt+Y
    old_shortcut = "if (e.altKey && (e.key === 'r' || e.key === 'R')) {"
    new_shortcut = """if (e.altKey && (e.key === 'y' || e.key === 'Y')) {
          e.preventDefault();
          switchView('platform-growth');
          showSystemChatNotice('📈 Centro de Mando: AI Platform Growth & Scaling Center 43.0 abierto (Fase 62).');
          const sel = document.getElementById('platform-tool-select');
          if (sel) sel.value = 'platform-growth';
        }
        
        """ + old_shortcut
    if old_shortcut in html and "e.key === 'y' || e.key === 'Y'" not in html:
        html = html.replace(old_shortcut, new_shortcut)
        print("✓ Atajo Alt+Y registrado")

    # 4. Scripts JS
    if 'function runPlatformGrowthDemoUI' not in html:
        last_script_idx = html.rfind('</script>')
        if last_script_idx != -1:
            html = html[:last_script_idx] + GROWTH_SCRIPTS_JS + '\n  ' + html[last_script_idx:]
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
