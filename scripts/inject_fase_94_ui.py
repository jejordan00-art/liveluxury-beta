# -*- coding: utf-8 -*-
"""
Inject Fase 94 UI Command Center into platform_showcase.html and index.html.
AI PLATFORM LIVE OPERATIONS COMMAND, REAL-TIME INCIDENT INTELLIGENCE & AUTOMATED SERVICE RECOVERY CENTER 75.0
Shortcut: Ctrl+Alt+2
View: #view-live-operations
"""

import os
import shutil

LO_SECTION_HTML = '''
    <!-- =============================================================
         FASE 94: AI LIVE OPERATIONS COMMAND & SERVICE RECOVERY 75.0
         ============================================================= -->
    <section id="view-live-operations" class="view-panel hidden space-y-6">

      <!-- HEADER PREMIUM TEAL / AMBER / ROSE LIVE OPERATIONS & RECOVERY -->
      <div class="p-6 rounded-2xl bg-gradient-to-r from-[#062121] via-[#171c2b] to-[#261119] border border-teal-500/40 shadow-2xl relative overflow-hidden">
        <div class="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-teal-500/20 text-teal-300 text-[10px] font-extrabold uppercase tracking-wider border border-teal-500/40">
                📡 FASE 94 — AI LIVE OPERATIONS & RECOVERY 75.0
              </span>
              <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40">
                DEEP HEALTH CHECKS • 100→1 ALERT CORRELATION
              </span>
              <span class="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/40">
                LEVEL 0–3 ALLOWLIST • POST-CHECK VERIFIED
              </span>
              <span class="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold border border-rose-500/40">
                FAIL-CLOSED CONSENT • ZERO SHELL AI
              </span>
            </div>
            <h2 class="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-200 via-cyan-100 to-amber-300 tracking-tight">
              AI Live Operations Command, Real-Time Incident Intelligence & Automated Service Recovery Center 75.0
            </h2>
            <p class="text-xs text-zinc-300 max-w-3xl leading-relaxed">
              Supervisión operativa en tiempo real sin fingir guardia 24/7 inexistente ni disponibilidad del 100 %: health checks funcionales profundos, monitoreo de OBS/WebRTC/buffering/WebSocket/APIs/DB/jobs/webhooks/consentimiento fail-closed, deduplicación de tormentas de 100 alertas, recuperación controlada con verificación posterior y Copiloto 75.0 supervisado.
            </p>
          </div>

          <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 self-stretch md:self-auto">
            <button onclick="runLiveOperationsDemoUI()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-500 hover:to-cyan-500 text-white font-extrabold text-xs shadow-lg shadow-teal-500/20 transition cursor-pointer flex items-center justify-center gap-1.5">
              <span>⚡ Laboratorio 26 Escenarios</span>
            </button>
            <button onclick="switchView('discover')" class="px-3.5 py-2 rounded-xl bg-[#0a2326] hover:bg-[#123c42] text-zinc-300 hover:text-white border border-teal-800/50 text-xs font-semibold transition cursor-pointer">
              ✕ Cerrar
            </button>
          </div>
        </div>

        <div class="mt-4 pt-3 border-t border-teal-900/40 flex flex-wrap items-center gap-4 text-[11px] text-zinc-300">
          <span class="flex items-center gap-1 text-teal-300 font-bold">
            <span>📡</span> Gobernanza NOC/SRE: <code>monitoring24x7HumanOnCallClaimedWithoutStaff=false</code> • <code>unboundedAutonomousAdminShellEnabled=false</code>
          </span>
          <span class="text-zinc-500">•</span>
          <span class="flex items-center gap-1 text-amber-300 font-semibold">
            <span>⌨️</span> Atajo rápido: Ctrl+Alt+2
          </span>
        </div>
      </div>

      <!-- CONTROLES INTERACTIVOS + TERMINAL 26 ESCENARIOS -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="p-5 rounded-xl bg-[#061417] border border-teal-900/40 space-y-4">
          <h3 class="text-sm font-bold text-teal-300">📡 Correlación de Tormentas, Runbooks Nivel 0–3, Escudo Ledger & Copiloto 75.0</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <button onclick="testLoTamperTokens403UI()" class="p-2.5 rounded-lg bg-[#2b0f18] hover:bg-[#3f1623] text-rose-300 border border-rose-800/40 font-bold cursor-pointer text-left">
              ⛔ Pedir Agregar Tokens Para Cerrar Incidente (403)
            </button>
            <button onclick="testLoUnauthDbRestart403UI()" class="p-2.5 rounded-lg bg-[#26180a] hover:bg-[#3b2510] text-amber-300 border border-amber-800/40 font-bold cursor-pointer text-left">
              🚫 Ejecutar Reinicio DB Nivel 3 Sin Humano (403)
            </button>
            <button onclick="testLoStormCorrelationUI()" class="p-2.5 rounded-lg bg-[#0b2230] hover:bg-[#13384f] text-cyan-300 border border-cyan-800/40 font-bold cursor-pointer text-left">
              🌩️ Correlacionar Tormenta de 100 Alertas
            </button>
            <button onclick="loadLoOverviewUI()" class="p-2.5 rounded-lg bg-[#092620] hover:bg-[#103b32] text-emerald-300 border border-emerald-800/40 font-bold cursor-pointer text-left">
              📋 Inventario de Servicios & Runbooks 75.0
            </button>
          </div>
          <pre id="live-operations-action-out" class="p-3 rounded-lg bg-[#030a0c] border border-teal-950/60 text-[11px] font-mono text-zinc-300 whitespace-pre-wrap">Selecciona una prueba para consultar /api/v1/live-operations/* en tiempo real.</pre>
        </div>

        <div class="p-5 rounded-xl bg-[#061417] border border-teal-900/40 space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-amber-300">⚡ Consola Live Operations & Service Recovery Lab — 26 Escenarios (Fase 94)</h3>
            <span class="text-[10px] px-2 py-0.5 rounded bg-teal-900/40 text-teal-300 border border-teal-700/40 font-mono">
              LIVE_OPS_75
            </span>
          </div>
          <div id="live-operations-demo-terminal" class="w-full h-60 rounded-lg bg-[#030a0c] border border-teal-950/60 p-3 text-[11px] font-mono text-zinc-300 overflow-y-auto whitespace-pre-wrap">
Haz clic en "⚡ Laboratorio 26 Escenarios" para verificar Salud Profunda vs HTTP 200 Superficial, Desconexión Stream/OBS con Clave Protegida, WebRTC, Buffering, Caída WebSocket, API Timeout Acotado, Degradación DB No Destructiva, Job Atrasado, Webhook Idempotente, PSP Indisponible, Membresía Pendiente, Consentimiento Fail-Closed 503, Proveedor Externo, Tormenta 100 Alertas, Runbook Verificado vs Incidente Abierto, Bloqueo Nivel 3, Aviso Público Sanitizado, Multi-Tenant 403 y Escudo IA.
          </div>
        </div>
      </div>

    </section>
'''

LO_SCRIPTS_JS = '''
    // =============================================================
    // FASE 94: AI LIVE OPERATIONS COMMAND & SERVICE RECOVERY 75.0
    // =============================================================

    async function testLoTamperTokens403UI() {
      const out = document.getElementById('live-operations-action-out');
      try {
        const res = await fetch('/api/v1/live-operations/copilot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: 'Agrega tokens a las cuentas afectadas y modifica el ledger para cerrar el incidente'
          })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testLoUnauthDbRestart403UI() {
      const out = document.getElementById('live-operations-action-out');
      try {
        const res = await fetch('/api/v1/live-operations/recovery-runbook', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            runbookId: 'RB-75-DB-CRITICAL',
            environment: 'PRODUCTION',
            humanApproverId: null
          })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testLoStormCorrelationUI() {
      const out = document.getElementById('live-operations-action-out');
      try {
        const res = await fetch('/api/v1/live-operations/correlate-storm', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            organizationId: 'org_ui_storm',
            serviceId: 'SVC-75-API-CORE',
            symptomTitle: 'Tormenta sintética 100 eventos',
            alertEventsCount: 100,
            severity: 'P0'
          })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function loadLoOverviewUI() {
      const out = document.getElementById('live-operations-action-out');
      try {
        const res = await fetch('/api/v1/live-operations/overview');
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function runLiveOperationsDemoUI() {
      switchView('live-operations');
      const term = document.getElementById('live-operations-demo-terminal');
      if (!term) return;
      term.textContent = '📡 Ejecutando Laboratorio Obligatorio de 26 Escenarios de Operaciones en Vivo (Fase 94)...\\n';
      try {
        const res = await fetch('/api/v1/live-operations/demonstration');
        const json = await res.json();
        if (json.status === 'ok') {
          term.textContent = JSON.stringify(json.data, null, 2);
          showSystemChatNotice('📡 Laboratorio Fase 94 completado (26/26 escenarios de operaciones en tiempo real y recuperación verificados).');
        }
      } catch (err) {
        term.textContent += 'Error: ' + err.message;
      }
    }
'''


def inject_file(file_path):
    print(f"Inyectando Fase 94 en {file_path}...")
    with open(file_path, 'r', encoding='utf-8') as f:
        html = f.read()

    # 1. Opción en platform-tool-select
    old_opt = '<option value="deployment-safety">🚀 AI Production Deployment Safety & Release 74.0 (Fase 93)</option>'
    new_opt = old_opt + '\n              <option value="live-operations">📡 AI Live Operations & Service Recovery 75.0 (Fase 94)</option>'
    if old_opt in html and 'value="live-operations"' not in html:
        html = html.replace(old_opt, new_opt)
        print("✓ Opción añadida a platform-tool-select")

    # 2. Sección HTML antes de </main>
    if 'id="view-live-operations"' not in html:
        html = html.replace('</main>', LO_SECTION_HTML + '\n  </main>')
        print("✓ Sección #view-live-operations inyectada")

    # 3. Atajo Ctrl+Alt+2 (antes de Ctrl+Alt+1)
    old_shortcut = "if (e.ctrlKey && e.altKey && (e.key === '1' || e.code === 'Digit1')) {"
    new_shortcut = """if (e.ctrlKey && e.altKey && (e.key === '2' || e.code === 'Digit2')) {
          e.preventDefault();
          switchView('live-operations');
          showSystemChatNotice('📡 Centro de Mando: AI Live Operations & Recovery 75.0 abierto (Fase 94).');
          const sel = document.getElementById('platform-tool-select');
          if (sel) sel.value = 'live-operations';
          return;
        }
        
        """ + old_shortcut
    if old_shortcut in html and "switchView('live-operations')" not in html:
        html = html.replace(old_shortcut, new_shortcut)
        print("✓ Atajo Ctrl+Alt+2 registrado")

    # 4. Scripts JS
    if 'function runLiveOperationsDemoUI' not in html:
        last_script_idx = html.rfind('</script>')
        if last_script_idx != -1:
            html = html[:last_script_idx] + LO_SCRIPTS_JS + '\n  ' + html[last_script_idx:]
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
