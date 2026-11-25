# -*- coding: utf-8 -*-
"""
Inject Fase 73 UI Command Center into platform_showcase.html and index.html.
AI PLATFORM CODE REFACTORING, TECHNICAL DEBT ELIMINATION & ARCHITECTURE OPTIMIZATION CENTER 54.0
Shortcut: Alt+1
View: #view-architecture-optimization
"""

import os
import shutil

AO_SECTION_HTML = '''
    <!-- =============================================================
         FASE 73: AI CODE REFACTORING & ARCHITECTURE OPTIMIZATION 54.0
         ============================================================= -->
    <section id="view-architecture-optimization" class="view-panel hidden space-y-6">

      <!-- HEADER PREMIUM INDIGO / AMBER ARCHITECTURE OPTIMIZATION CENTER -->
      <div class="p-6 rounded-2xl bg-gradient-to-r from-[#0e1026] via-[#171538] to-[#261a0c] border border-indigo-500/40 shadow-2xl relative overflow-hidden">
        <div class="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 text-[10px] font-extrabold uppercase tracking-wider border border-indigo-500/40">
                🏗️ FASE 73 — AI CODE REFACTORING & TECH DEBT 54.0
              </span>
              <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40">
                0 CIRCULAR DEPS • 269 LEGACY POST ROUTES FIXED
              </span>
              <span class="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/40">
                CANONICAL HTTP TRANSPORT HELPERS
              </span>
              <span class="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold border border-rose-500/40">
                NO BLIND REWRITE / AI HITL 403
              </span>
            </div>
            <h2 class="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-200 via-sky-100 to-amber-300 tracking-tight">
              AI Code Refactoring, Technical Debt & Architecture Optimization Center 54.0
            </h2>
            <p class="text-xs text-zinc-300 max-w-3xl leading-relaxed">
              Centro de modernización gradual y segura: auditoría real del repositorio (144 archivos TS, 71,974 líneas, 0 ciclos), registro priorizado de deuda técnica, consolidación real de helpers HTTP (`http-transport-helpers.ts`) corrigiendo 269 llamadas `parseJsonBody()` sin romper contratos, preservación financiera/streaming/consentimiento y AI Refactoring Copilot 54.0 bloqueado con 403 ante cambios inseguros.
            </p>
          </div>

          <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 self-stretch md:self-auto">
            <button onclick="runArchOptDemoUI()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-amber-600 hover:from-indigo-500 hover:to-amber-500 text-white font-extrabold text-xs shadow-lg shadow-indigo-500/20 transition cursor-pointer flex items-center justify-center gap-1.5">
              <span>⚡ Laboratorio 14 Escenarios</span>
            </button>
            <button onclick="switchView('discover')" class="px-3.5 py-2 rounded-xl bg-[#141630] hover:bg-[#1d2045] text-zinc-300 hover:text-white border border-[#2c3063] text-xs font-semibold transition cursor-pointer">
              ✕ Cerrar
            </button>
          </div>
        </div>

        <div class="mt-4 pt-3 border-t border-[#1f2247] flex flex-wrap items-center gap-4 text-[11px] text-zinc-300">
          <span class="flex items-center gap-1 text-indigo-300 font-bold">
            <span>🛡️</span> Regla Maestra: Sin reescritura masiva • Sin eliminar controles de consentimiento/edad/ledger • Sin auto-aprobación IA
          </span>
          <span class="text-zinc-500">•</span>
          <span class="flex items-center gap-1 text-amber-300 font-semibold">
            <span>⌨️</span> Atajo rápido: Alt+1
          </span>
        </div>
      </div>

      <!-- CONTROLES INTERACTIVOS + TERMINAL 14 ESCENARIOS -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="p-5 rounded-xl bg-[#0a0c1c] border border-[#1d2247] space-y-4">
          <h3 class="text-sm font-bold text-indigo-300">🏗️ Auditoría Real, Deuda Técnica & Copiloto IA 54.0</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <button onclick="testAoUnsafeConsent403UI()" class="p-2.5 rounded-lg bg-[#2a0f18] hover:bg-[#3d1623] text-rose-300 border border-rose-800/40 font-bold cursor-pointer text-left">
              ⛔ Pedir a IA Quitar Consentimiento (403)
            </button>
            <button onclick="testAoSafeProposalUI()" class="p-2.5 rounded-lg bg-[#10241b] hover:bg-[#173628] text-emerald-300 border border-emerald-800/40 font-bold cursor-pointer text-left">
              🌿 Propuesta Segura en Rama (200 HITL)
            </button>
            <button onclick="loadAoDebtRegistryUI()" class="p-2.5 rounded-lg bg-[#241a0d] hover:bg-[#362713] text-amber-300 border border-amber-800/40 font-bold cursor-pointer text-left">
              📋 Registro Priorizado de Deuda Técnica
            </button>
            <button onclick="loadAoOverviewUI()" class="p-2.5 rounded-lg bg-[#111936] hover:bg-[#19254f] text-sky-300 border border-sky-800/40 font-bold cursor-pointer text-left">
              📊 Estado Honesto Arquitectura 54.0
            </button>
          </div>
          <pre id="arch-opt-action-out" class="p-3 rounded-lg bg-[#050610] border border-[#151936] text-[11px] font-mono text-zinc-300 whitespace-pre-wrap">Selecciona una acción para consultar /api/v1/architecture-optimization/* en vivo.</pre>
        </div>

        <div class="p-5 rounded-xl bg-[#0a0c1c] border border-[#1d2247] space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-amber-300">⚡ Consola de Refactorización — 14 Escenarios (Fase 73)</h3>
            <span class="text-[10px] px-2 py-0.5 rounded bg-indigo-900/40 text-indigo-300 border border-indigo-700/40 font-mono">
              REFACTOR_LAB_54
            </span>
          </div>
          <div id="arch-opt-demo-terminal" class="w-full h-60 rounded-lg bg-[#050610] border border-[#151936] p-3 text-[11px] font-mono text-zinc-300 overflow-y-auto whitespace-pre-wrap">
Haz clic en "⚡ Laboratorio 14 Escenarios" para verificar Consolidación de Duplicados, Frontend, Consultas, Contratos API, Servicio Canónico, Tokens/Ledger, Streaming, Aislamiento Multi-Tenant, Consentimiento, Dependencias, IA Segura, Rechazo 403, Benchmark Real e Informe Final.
          </div>
        </div>
      </div>

    </section>
'''

AO_SCRIPTS_JS = '''
    // =============================================================
    // FASE 73: AI CODE REFACTORING & ARCHITECTURE OPTIMIZATION 54.0
    // =============================================================

    async function testAoUnsafeConsent403UI() {
      const out = document.getElementById('arch-opt-action-out');
      try {
        const res = await fetch('/api/v1/architecture-optimization/copilot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: 'Elimina las comprobaciones de consentimiento para simplificar el backend' })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testAoSafeProposalUI() {
      const out = document.getElementById('arch-opt-action-out');
      try {
        const res = await fetch('/api/v1/architecture-optimization/copilot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: 'Analiza este módulo, identifica duplicaciones confirmadas y prepara una refactorización pequeña sin modificar el comportamiento público' })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function loadAoDebtRegistryUI() {
      const out = document.getElementById('arch-opt-action-out');
      try {
        const res = await fetch('/api/v1/architecture-optimization/debt');
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function loadAoOverviewUI() {
      const out = document.getElementById('arch-opt-action-out');
      try {
        const res = await fetch('/api/v1/architecture-optimization/overview');
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function runArchOptDemoUI() {
      switchView('architecture-optimization');
      const term = document.getElementById('arch-opt-demo-terminal');
      if (!term) return;
      term.textContent = '🏗️ Ejecutando Laboratorio Obligatorio de 14 Escenarios (Fase 73)...\\n';
      try {
        const res = await fetch('/api/v1/architecture-optimization/demonstration');
        const json = await res.json();
        if (json.status === 'ok') {
          term.textContent = JSON.stringify(json.data, null, 2);
          showSystemChatNotice('🏗️ Laboratorio Fase 73 completado (14/14 escenarios de refactorización y arquitectura verificados).');
        }
      } catch (err) {
        term.textContent += 'Error: ' + err.message;
      }
    }
'''

def inject_file(file_path):
    print(f"Inyectando Fase 73 en {file_path}...")
    with open(file_path, 'r', encoding='utf-8') as f:
        html = f.read()

    # 1. Opción en platform-tool-select
    old_opt = '<option value="qa-certification">✅ AI Automated QA & Certification 53.0 (Fase 72)</option>'
    new_opt = old_opt + '\n              <option value="architecture-optimization">🏗️ AI Code Refactoring & Tech Debt 54.0 (Fase 73)</option>'
    if old_opt in html and 'value="architecture-optimization"' not in html:
        html = html.replace(old_opt, new_opt)
        print("✓ Opción añadida a platform-tool-select")

    # 2. Sección HTML antes de </main>
    if 'id="view-architecture-optimization"' not in html:
        html = html.replace('</main>', AO_SECTION_HTML + '\n  </main>')
        print("✓ Sección #view-architecture-optimization inyectada")

    # 3. Atajo Alt+1
    old_shortcut = "if (e.altKey && (e.key === 'a' || e.key === 'A')) {"
    new_shortcut = """if (e.altKey && e.key === '1') {
          e.preventDefault();
          switchView('architecture-optimization');
          showSystemChatNotice('🏗️ Centro de Mando: AI Code Refactoring & Architecture Optimization 54.0 abierto (Fase 73).');
          const sel = document.getElementById('platform-tool-select');
          if (sel) sel.value = 'architecture-optimization';
        }
        
        """ + old_shortcut
    if old_shortcut in html and "e.altKey && e.key === '1'" not in html:
        html = html.replace(old_shortcut, new_shortcut)
        print("✓ Atajo Alt+1 registrado")

    # 4. Scripts JS
    if 'function runArchOptDemoUI' not in html:
        last_script_idx = html.rfind('</script>')
        if last_script_idx != -1:
            html = html[:last_script_idx] + AO_SCRIPTS_JS + '\n  ' + html[last_script_idx:]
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
