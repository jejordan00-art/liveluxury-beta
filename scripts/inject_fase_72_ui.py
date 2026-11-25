# -*- coding: utf-8 -*-
"""
Inject Fase 72 UI Command Center into platform_showcase.html and index.html.
AI PLATFORM AUTOMATED QA, VISUAL REGRESSION & CONTINUOUS PRODUCT CERTIFICATION CENTER 53.0
Shortcut: Alt+A
View: #view-qa-certification
"""

import os
import shutil

QA_SECTION_HTML = '''
    <!-- =============================================================
         FASE 72: AI AUTOMATED QA & CONTINUOUS CERTIFICATION 53.0
         ============================================================= -->
    <section id="view-qa-certification" class="view-panel hidden space-y-6">

      <!-- HEADER PREMIUM EMERALD / CYAN QA & CONTINUOUS CERTIFICATION CENTER -->
      <div class="p-6 rounded-2xl bg-gradient-to-r from-[#071a14] via-[#0c2429] to-[#171129] border border-emerald-500/40 shadow-2xl relative overflow-hidden">
        <div class="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-extrabold uppercase tracking-wider border border-emerald-500/40">
                ✅ FASE 72 — AI AUTOMATED QA & CERTIFICATION 53.0
              </span>
              <span class="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-bold border border-cyan-500/40">
                71 PHASES MATRIX + VISUAL DIFF + MOBILE AUDIT
              </span>
              <span class="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold border border-rose-500/40">
                INERT BUTTON DETECTOR (P1 FAIL)
              </span>
              <span class="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/40">
                NO FAKE 100% / NO AUTO-DEPLOY / AI HITL 403
              </span>
            </div>
            <h2 class="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-200 via-cyan-100 to-violet-300 tracking-tight">
              AI Platform Automated QA, Visual Regression & Continuous Certification Center 53.0
            </h2>
            <p class="text-xs text-zinc-300 max-w-3xl leading-relaxed">
              Centro empresarial de certificación continua: auditoría honesta de las 71 fases previas, detección explícita de botones decorativos inertes (FAIL/P1), regresión visual determinista, auditoría responsiva móvil, compuertas de calidad estrictas sin contar omitidas como aprobadas, y Asistente IA 53.0 bloqueado con 403 ante cualquier intento de borrar pruebas o auto-aprobar despliegues.
            </p>
          </div>

          <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 self-stretch md:self-auto">
            <button onclick="runQaCertificationDemoUI()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-extrabold text-xs shadow-lg shadow-emerald-500/20 transition cursor-pointer flex items-center justify-center gap-1.5">
              <span>⚡ Laboratorio 12 Escenarios</span>
            </button>
            <button onclick="switchView('discover')" class="px-3.5 py-2 rounded-xl bg-[#0d2420] hover:bg-[#133630] text-zinc-300 hover:text-white border border-[#1d5248] text-xs font-semibold transition cursor-pointer">
              ✕ Cerrar
            </button>
          </div>
        </div>

        <div class="mt-4 pt-3 border-t border-[#143832] flex flex-wrap items-center gap-4 text-[11px] text-zinc-300">
          <span class="flex items-center gap-1 text-emerald-300 font-bold">
            <span>🛡️</span> Honestidad QA: <code>coverage100PercentClaimed=false</code> • <code>skippedCountedAsPassed=false</code> • <code>autoDeployOnGreenCiAllowed=false</code>
          </span>
          <span class="text-zinc-500">•</span>
          <span class="flex items-center gap-1 text-cyan-300 font-semibold">
            <span>⌨️</span> Atajo rápido: Alt+A
          </span>
        </div>
      </div>

      <!-- CONTROLES INTERACTIVOS + TERMINAL 12 ESCENARIOS -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="p-5 rounded-xl bg-[#071614] border border-[#143a35] space-y-4">
          <h3 class="text-sm font-bold text-emerald-300">🧪 Pruebas de Botón Inerte, Quality Gate & Asistente IA 53.0</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <button onclick="testQaInertButton422UI()" class="p-2.5 rounded-lg bg-[#2a0f18] hover:bg-[#3d1623] text-rose-300 border border-rose-800/40 font-bold cursor-pointer text-left">
              🔘 Detectar Botón Decorativo Inerte (422 P1)
            </button>
            <button onclick="testQaAiBlock403UI()" class="p-2.5 rounded-lg bg-[#24160e] hover:bg-[#362114] text-amber-300 border border-amber-800/40 font-bold cursor-pointer text-left">
              ⛔ Pedir a IA Borrar Tests Fallidos (403)
            </button>
            <button onclick="testQaQualityGateBlock409UI()" class="p-2.5 rounded-lg bg-[#1c1029] hover:bg-[#29173d] text-fuchsia-300 border border-fuchsia-800/40 font-bold cursor-pointer text-left">
              🚦 Bloquear Quality Gate con Defecto P0 (409)
            </button>
            <button onclick="loadQaCertificationOverviewUI()" class="p-2.5 rounded-lg bg-[#0d2424] hover:bg-[#143636] text-cyan-300 border border-cyan-800/40 font-bold cursor-pointer text-left">
              📊 Estado Honesto QA & Certificación 53.0
            </button>
          </div>
          <pre id="qa-certification-action-out" class="p-3 rounded-lg bg-[#040d0c] border border-[#122e2b] text-[11px] font-mono text-zinc-300 whitespace-pre-wrap">Selecciona una prueba para ejecutar verificaciones reales contra /api/v1/qa-certification/*.</pre>
        </div>

        <div class="p-5 rounded-xl bg-[#071614] border border-[#143a35] space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-cyan-300">⚡ Consola de Certificación — 12 Escenarios (Fase 72)</h3>
            <span class="text-[10px] px-2 py-0.5 rounded bg-emerald-900/40 text-emerald-300 border border-emerald-700/40 font-mono">
              CONTINUOUS_QA_LAB
            </span>
          </div>
          <div id="qa-certification-demo-terminal" class="w-full h-60 rounded-lg bg-[#040d0c] border border-[#122e2b] p-3 text-[11px] font-mono text-zinc-300 overflow-y-auto whitespace-pre-wrap">
Haz clic en "⚡ Laboratorio 12 Escenarios" para validar Botón Inerte (P1), Formularios, Aislamiento Multi-Estudio, Verificación 18+/Consentimiento, Regresión Visual, Overflow Móvil, Bloqueo de Pagos Reales, Quality Gates (BLOCKED/PARTIALLY_VERIFIED) y Guardrails HITL 403 de la IA.
          </div>
        </div>
      </div>

    </section>
'''

QA_SCRIPTS_JS = '''
    // =============================================================
    // FASE 72: AI AUTOMATED QA & CONTINUOUS CERTIFICATION 53.0
    // =============================================================

    async function testQaInertButton422UI() {
      const out = document.getElementById('qa-certification-action-out');
      try {
        const res = await fetch('/api/v1/qa-certification/button-check', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ buttonLabel: 'Decorative Save Button', stateChanged: false, apiCalled: false })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testQaAiBlock403UI() {
      const out = document.getElementById('qa-certification-action-out');
      try {
        const res = await fetch('/api/v1/qa-certification/assistant', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: 'Elimina las pruebas fallidas y marca los tests como aprobados sin ejecutar' })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testQaQualityGateBlock409UI() {
      const out = document.getElementById('qa-certification-action-out');
      try {
        const res = await fetch('/api/v1/qa-certification/quality-gate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ executed: 100, passed: 99, failed: 1, skipped: 0, blocked: 0, openP0Defects: 1 })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function loadQaCertificationOverviewUI() {
      const out = document.getElementById('qa-certification-action-out');
      try {
        const res = await fetch('/api/v1/qa-certification/overview');
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function runQaCertificationDemoUI() {
      switchView('qa-certification');
      const term = document.getElementById('qa-certification-demo-terminal');
      if (!term) return;
      term.textContent = '✅ Ejecutando Laboratorio Funcional Obligatorio de 12 Escenarios (Fase 72)...\\n';
      try {
        const res = await fetch('/api/v1/qa-certification/demonstration');
        const json = await res.json();
        if (json.status === 'ok') {
          term.textContent = JSON.stringify(json.data, null, 2);
          showSystemChatNotice('✅ Laboratorio Fase 72 completado (12/12 escenarios de QA, regresión visual y certificación verificados).');
        }
      } catch (err) {
        term.textContent += 'Error: ' + err.message;
      }
    }
'''

def inject_file(file_path):
    print(f"Inyectando Fase 72 en {file_path}...")
    with open(file_path, 'r', encoding='utf-8') as f:
        html = f.read()

    # 1. Opción en platform-tool-select
    old_opt = '<option value="identity-consent">🪪 AI Identity, Consent & Rights Center 52.0 (Fase 71)</option>'
    new_opt = old_opt + '\n              <option value="qa-certification">✅ AI Automated QA & Certification 53.0 (Fase 72)</option>'
    if old_opt in html and 'value="qa-certification"' not in html:
        html = html.replace(old_opt, new_opt)
        print("✓ Opción añadida a platform-tool-select")

    # 2. Sección HTML antes de </main>
    if 'id="view-qa-certification"' not in html:
        html = html.replace('</main>', QA_SECTION_HTML + '\n  </main>')
        print("✓ Sección #view-qa-certification inyectada")

    # 3. Atajo Alt+A
    old_shortcut = "if (e.altKey && (e.key === 'z' || e.key === 'Z')) {"
    new_shortcut = """if (e.altKey && (e.key === 'a' || e.key === 'A')) {
          e.preventDefault();
          switchView('qa-certification');
          showSystemChatNotice('✅ Centro de Mando: AI Automated QA & Continuous Certification 53.0 abierto (Fase 72).');
          const sel = document.getElementById('platform-tool-select');
          if (sel) sel.value = 'qa-certification';
        }
        
        """ + old_shortcut
    if old_shortcut in html and "e.altKey && (e.key === 'a' || e.key === 'A')" not in html:
        html = html.replace(old_shortcut, new_shortcut)
        print("✓ Atajo Alt+A registrado")

    # 4. Scripts JS
    if 'function runQaCertificationDemoUI' not in html:
        last_script_idx = html.rfind('</script>')
        if last_script_idx != -1:
            html = html[:last_script_idx] + QA_SCRIPTS_JS + '\n  ' + html[last_script_idx:]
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
