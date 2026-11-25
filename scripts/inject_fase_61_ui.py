# -*- coding: utf-8 -*-
"""
Inject Fase 61 UI Command Center into platform_showcase.html and index.html.
MASTER LAUNCH & RELIABILITY COMMAND CENTER 42.0
Shortcut: Alt+R
View: #view-launch-reliability
"""

import os
import shutil

LAUNCH_SECTION_HTML = '''
    <!-- =============================================================
         FASE 61: CONTROLLED LAUNCH, HYPERCARE & RELIABILITY 42.0
         ============================================================= -->
    <section id="view-launch-reliability" class="view-panel hidden space-y-6">

      <!-- HEADER PREMIUM DEEP SLATE / ORANGE SRE / EMERALD -->
      <div class="p-6 rounded-2xl bg-gradient-to-r from-[#120f0a] via-[#1f170c] to-[#0d0b08] border border-orange-500/40 shadow-2xl relative overflow-hidden">
        <div class="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-orange-500/20 text-orange-300 text-[10px] font-extrabold uppercase tracking-wider border border-orange-500/40">
                🚀 FASE 61 — LAUNCH & RELIABILITY CENTER 42.0
              </span>
              <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40">
                STAGING ISOLATED (v42.0.0)
              </span>
              <span class="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold border border-rose-500/40">
                PRODUCCIÓN: NO-GO (FASE 60 GATE)
              </span>
              <span class="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-bold border border-cyan-500/40">
                SAFE ROLLBACK & KILL SWITCHES
              </span>
              <span class="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-[10px] font-bold border border-purple-500/40">
                AI SRE COPILOT (HITL)
              </span>
            </div>
            <h2 class="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-200 via-amber-100 to-yellow-300 tracking-tight">
              Controlled Production Launch, Hypercare & Continuous Reliability 42.0
            </h2>
            <p class="text-xs text-zinc-300 max-w-3xl leading-relaxed">
              Centro SRE y DevOps integrado con la Fase 60: gestión de releases reproducibles, beta cerrada con invitaciones de un solo uso, SLIs/SLOs realistas, alertas deduplicadas, centro de incidentes (8 estados), AI Reliability Copilot supervisado, rollback seguro ensayado en staging y guardrails presupuestarios sin auto-escalado descontrolado.
            </p>
          </div>

          <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 self-stretch md:self-auto">
            <button onclick="runControlledLaunchDemoUI()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white font-extrabold text-xs shadow-lg shadow-orange-500/20 transition cursor-pointer flex items-center justify-center gap-1.5">
              <span>⚡ Demostración 10 Pruebas</span>
            </button>
            <button onclick="switchView('discover')" class="px-3.5 py-2 rounded-xl bg-[#241b0f] hover:bg-[#332615] text-zinc-300 hover:text-white border border-[#4a371e] text-xs font-semibold transition cursor-pointer">
              ✕ Cerrar
            </button>
          </div>
        </div>

        <div class="mt-4 pt-3 border-t border-[#302312] flex flex-wrap items-center gap-4 text-[11px] text-zinc-300">
          <span class="flex items-center gap-1 text-rose-300 font-bold">
            <span>⛔</span> Compuerta Fase 60 Activa: Producción bloqueada (NO-GO) hasta cerrar bloqueadores externos y firma humana
          </span>
          <span class="text-zinc-500">•</span>
          <span class="flex items-center gap-1 text-amber-300 font-semibold">
            <span>🛡️</span> Kill Switches Protegidos: Prohibido desactivar edad 18+, consentimiento o auditoría
          </span>
        </div>
      </div>

      <!-- CONTROLES INTERACTIVOS + TERMINAL DE DEMOSTRACIÓN 10 PRUEBAS -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="p-5 rounded-xl bg-[#120e09] border border-[#2b2113] space-y-4">
          <h3 class="text-sm font-bold text-orange-300">🎛️ Acciones Controladas de Staging (Sin Dinero Real)</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <button onclick="testBetaAccessUninvitedUI()" class="p-2.5 rounded-lg bg-[#1d160d] hover:bg-[#2b2013] text-amber-300 border border-amber-800/40 font-bold cursor-pointer text-left">
              🔒 Probar Bloqueo Beta (No Invitado 403)
            </button>
            <button onclick="testProtectedKillSwitchUI()" class="p-2.5 rounded-lg bg-[#241014] hover:bg-[#33161c] text-rose-300 border border-rose-800/40 font-bold cursor-pointer text-left">
              🛡️ Probar Kill Switch 18+ (Bloqueado 403)
            </button>
            <button onclick="executeStagingRollbackUI()" class="p-2.5 rounded-lg bg-[#121f1c] hover:bg-[#192e29] text-emerald-300 border border-emerald-800/40 font-bold cursor-pointer text-left">
              ⏪ Ensayar Rollback Seguro (Staging)
            </button>
            <button onclick="checkProgressiveDecisionUI()" class="p-2.5 rounded-lg bg-[#121926] hover:bg-[#1b2538] text-cyan-300 border border-cyan-800/40 font-bold cursor-pointer text-left">
              ⚖️ Consultar Decisión GO/NO-GO (IA Bloqueada)
            </button>
          </div>
          <pre id="launch-reliability-action-out" class="p-3 rounded-lg bg-[#090705] border border-[#241b10] text-[11px] font-mono text-zinc-300 whitespace-pre-wrap">Selecciona una prueba controlada para verificar el backend en tiempo real.</pre>
        </div>

        <div class="p-5 rounded-xl bg-[#120e09] border border-[#2b2113] space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-amber-300">⚡ Consola de Demostración — 10 Pruebas Obligatorias (Fase 61)</h3>
            <span class="text-[10px] px-2 py-0.5 rounded bg-emerald-900/40 text-emerald-300 border border-emerald-700/40 font-mono">
              productionOpened: false
            </span>
          </div>
          <div id="launch-reliability-demo-terminal" class="w-full h-60 rounded-lg bg-[#090705] border border-[#241b10] p-3 text-[11px] font-mono text-zinc-300 overflow-y-auto whitespace-pre-wrap">
Haz clic en "⚡ Demostración 10 Pruebas" para ejecutar el ciclo completo: Build -> Staging -> Beta Cerrada -> Streaming/OBS -> Chat -> Finanzas Sandbox -> Incidente/Alerta -> Rollback -> Backup SHA-256 -> GO/NO-GO.
          </div>
        </div>
      </div>

    </section>
'''

LAUNCH_SCRIPTS_JS = '''
    // =============================================================
    // FASE 61: CONTROLLED LAUNCH, HYPERCARE & RELIABILITY 42.0
    // =============================================================

    async function testBetaAccessUninvitedUI() {
      const out = document.getElementById('launch-reliability-action-out');
      try {
        const res = await fetch('/api/v1/launch-reliability/beta/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: 'usuario_no_invitado', ageVerified: true, role: 'VIEWER' })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testProtectedKillSwitchUI() {
      const out = document.getElementById('launch-reliability-action-out');
      try {
        const res = await fetch('/api/v1/launch-reliability/kill-switch', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ featureName: 'age_verification_18_plus', enable: false, actorId: 'ui_test' })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function executeStagingRollbackUI() {
      const out = document.getElementById('launch-reliability-action-out');
      try {
        const res = await fetch('/api/v1/launch-reliability/rollback/staging', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ actorId: 'human_sre_lead', actorIsAi: false })
        });
        const json = await res.json();
        out.textContent = JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function checkProgressiveDecisionUI() {
      const out = document.getElementById('launch-reliability-action-out');
      try {
        const res = await fetch('/api/v1/launch-reliability/decision?stage=PUBLIC_PRODUCTION&byAi=true');
        const json = await res.json();
        out.textContent = JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function runControlledLaunchDemoUI() {
      switchView('launch-reliability');
      const term = document.getElementById('launch-reliability-demo-terminal');
      if (!term) return;
      term.textContent = '🚀 Ejecutando Demostración Obligatoria de 10 Pruebas en Staging Aislado (Fase 61)...\\n';
      try {
        const res = await fetch('/api/v1/launch-reliability/demonstration');
        const json = await res.json();
        if (json.status === 'ok') {
          term.textContent = JSON.stringify(json.data, null, 2);
          showSystemChatNotice('🚀 Demostración Fase 61 completada (10/10 PASS). Producción permanece cerrada (NO-GO).');
        }
      } catch (err) {
        term.textContent += 'Error: ' + err.message;
      }
    }
'''

def inject_file(file_path):
    print(f"Inyectando Fase 61 en {file_path}...")
    with open(file_path, 'r', encoding='utf-8') as f:
        html = f.read()

    # 1. Opción en platform-tool-select
    old_opt = '<option value="go-live-certification">🏆 Master Go-Live Certification Center 41.0 (Fase 60)</option>'
    new_opt = old_opt + '\n              <option value="launch-reliability">🚀 Controlled Launch & Reliability 42.0 (Fase 61)</option>'
    if old_opt in html and 'value="launch-reliability"' not in html:
        html = html.replace(old_opt, new_opt)
        print("✓ Opción añadida a platform-tool-select")

    # 2. Sección HTML antes de </main>
    if 'id="view-launch-reliability"' not in html:
        html = html.replace('</main>', LAUNCH_SECTION_HTML + '\n  </main>')
        print("✓ Sección #view-launch-reliability inyectada")

    # 3. Atajo Alt+R
    old_shortcut = "if (e.altKey && (e.key === 'l' || e.key === 'L')) {"
    new_shortcut = """if (e.altKey && (e.key === 'r' || e.key === 'R')) {
          e.preventDefault();
          switchView('launch-reliability');
          showSystemChatNotice('🚀 Centro de Mando: Controlled Launch & Reliability Center 42.0 abierto (Fase 61).');
          const sel = document.getElementById('platform-tool-select');
          if (sel) sel.value = 'launch-reliability';
        }
        
        """ + old_shortcut
    if old_shortcut in html and "e.key === 'r' || e.key === 'R'" not in html:
        html = html.replace(old_shortcut, new_shortcut)
        print("✓ Atajo Alt+R registrado")

    # 4. Scripts JS
    if 'function runControlledLaunchDemoUI' not in html:
        last_script_idx = html.rfind('</script>')
        if last_script_idx != -1:
            html = html[:last_script_idx] + LAUNCH_SCRIPTS_JS + '\n  ' + html[last_script_idx:]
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
