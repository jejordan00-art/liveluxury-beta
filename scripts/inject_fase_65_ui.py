# -*- coding: utf-8 -*-
"""
Inject Fase 65 UI Command Center into platform_showcase.html and index.html.
ENTERPRISE DISASTER RECOVERY, CHAOS ENGINEERING & HIGH AVAILABILITY CENTER 46.0
Shortcut: Alt+H
View: #view-disaster-recovery
"""

import os
import shutil

DR_SECTION_HTML = '''
    <!-- =============================================================
         FASE 65: ENTERPRISE DISASTER RECOVERY & CHAOS CENTER 46.0
         ============================================================= -->
    <section id="view-disaster-recovery" class="view-panel hidden space-y-6">

      <!-- HEADER PREMIUM AMBER / SLATE DISASTER RECOVERY & CHAOS CENTER -->
      <div class="p-6 rounded-2xl bg-gradient-to-r from-[#171107] via-[#261a0a] to-[#0e131f] border border-amber-500/40 shadow-2xl relative overflow-hidden">
        <div class="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-extrabold uppercase tracking-wider border border-amber-500/40">
                🔄 FASE 65 — DISASTER RECOVERY, CHAOS & HA CENTER 46.0
              </span>
              <span class="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-bold border border-cyan-500/40">
                SHA-256 ISOLATED RESTORE LAB
              </span>
              <span class="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold border border-rose-500/40">
                PROD CHAOS FORBIDDEN (403)
              </span>
              <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40">
                NO 100% FAKE SLA / HUMAN FAILOVER ONLY
              </span>
            </div>
            <h2 class="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-orange-100 to-cyan-300 tracking-tight">
              Enterprise Disaster Recovery, Chaos Engineering & High Availability 46.0
            </h2>
            <p class="text-xs text-zinc-300 max-w-3xl leading-relaxed">
              Centro de continuidad operativa, detección de SPOFs, circuit breakers, degradación controlada fail-closed (jamás desactiva verificación 18+ ni finanzas), laboratorio aislado de restauración de backups SHA-256 con medición real, Chaos Engineering bloqueado en producción y AI DR Copilot 46.0 bajo aprobación humana obligatoria.
            </p>
          </div>

          <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 self-stretch md:self-auto">
            <button onclick="runDisasterRecoveryDemoUI()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-extrabold text-xs shadow-lg shadow-amber-500/20 transition cursor-pointer flex items-center justify-center gap-1.5">
              <span>⚡ Laboratorio DR 10 Escenarios</span>
            </button>
            <button onclick="switchView('discover')" class="px-3.5 py-2 rounded-xl bg-[#241a0d] hover:bg-[#362713] text-zinc-300 hover:text-white border border-[#523b1d] text-xs font-semibold transition cursor-pointer">
              ✕ Cerrar
            </button>
          </div>
        </div>

        <div class="mt-4 pt-3 border-t border-[#362611] flex flex-wrap items-center gap-4 text-[11px] text-zinc-300">
          <span class="flex items-center gap-1 text-amber-300 font-bold">
            <span>🛡️</span> Fail-Closed: Ni caídas de caché ni degradaciones apagan verificación 18+, auth o integridad del Ledger
          </span>
          <span class="text-zinc-500">•</span>
          <span class="flex items-center gap-1 text-cyan-300 font-semibold">
            <span>👤</span> Failover y Rollback Destructivo: Prohibidos para IA sin aprobación humana explícita
          </span>
        </div>
      </div>

      <!-- CONTROLES INTERACTIVOS + TERMINAL 10 ESCENARIOS -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="p-5 rounded-xl bg-[#120e08] border border-[#382a14] space-y-4">
          <h3 class="text-sm font-bold text-amber-300">🧪 Pruebas de Resiliencia, Backups & Guardrails (Staging)</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <button onclick="testChaosProdBlockUI()" class="p-2.5 rounded-lg bg-[#2a0f18] hover:bg-[#3d1623] text-rose-300 border border-rose-800/40 font-bold cursor-pointer text-left">
              ⛔ Caos en Producción (Bloqueo 403)
            </button>
            <button onclick="testIsolatedBackupRestoreUI()" class="p-2.5 rounded-lg bg-[#0d241c] hover:bg-[#14362a] text-emerald-300 border border-emerald-800/40 font-bold cursor-pointer text-left">
              💾 Restaurar Backup SHA-256 (Lab)
            </button>
            <button onclick="testAiDrCopilotPlanUI()" class="p-2.5 rounded-lg bg-[#0f1d2e] hover:bg-[#162b45] text-cyan-300 border border-cyan-800/40 font-bold cursor-pointer text-left">
              🤖 Copiloto DR: Plan DB + Streaming
            </button>
            <button onclick="loadDrOverviewUI()" class="p-2.5 rounded-lg bg-[#241b0c] hover:bg-[#362912] text-amber-300 border border-amber-800/40 font-bold cursor-pointer text-left">
              📊 Estado Honesto DR & SPOFs
            </button>
          </div>
          <pre id="disaster-recovery-action-out" class="p-3 rounded-lg bg-[#0a0805] border border-[#2e2210] text-[11px] font-mono text-zinc-300 whitespace-pre-wrap">Selecciona una verificación para comprobar en tiempo real la resiliencia y los guardrails DR en backend.</pre>
        </div>

        <div class="p-5 rounded-xl bg-[#120e08] border border-[#382a14] space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-cyan-300">⚡ Consola de Recuperación — 10 Escenarios DR (Fase 65)</h3>
            <span class="text-[10px] px-2 py-0.5 rounded bg-amber-900/40 text-amber-300 border border-amber-700/40 font-mono">
              STAGING_LAB
            </span>
          </div>
          <div id="disaster-recovery-demo-terminal" class="w-full h-60 rounded-lg bg-[#0a0805] border border-[#2e2210] p-3 text-[11px] font-mono text-zinc-300 overflow-y-auto whitespace-pre-wrap">
Haz clic en "⚡ Laboratorio DR 10 Escenarios" para validar Caída API + Circuit Breaker, DB Aislada Fail-Closed, Restauración Backup SHA-256, Streaming/OBS con Clave Revocada, Chat sin Duplicados ni Revocados, Proveedor Financiero Sandbox, Worker Idempotente, Rollback Staging, Failover Simulado con Aprobación Humana y Copiloto IA DR.
          </div>
        </div>
      </div>

    </section>
'''

DR_SCRIPTS_JS = '''
    // =============================================================
    // FASE 65: ENTERPRISE DISASTER RECOVERY & CHAOS CENTER 46.0
    // =============================================================

    async function testChaosProdBlockUI() {
      const out = document.getElementById('disaster-recovery-action-out');
      try {
        const res = await fetch('/api/v1/disaster-recovery/chaos/run', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ environment: 'PRODUCTION', humanApproved: true, killSwitchReady: true })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testIsolatedBackupRestoreUI() {
      const out = document.getElementById('disaster-recovery-action-out');
      try {
        const res = await fetch('/api/v1/disaster-recovery/backups/restore-lab', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ system: 'synthetic_ui_ledger', records: [{ id: 'syn_1', usdCents: 500 }, { id: 'syn_2', usdCents: 1000 }] })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testAiDrCopilotPlanUI() {
      const out = document.getElementById('disaster-recovery-action-out');
      try {
        const res = await fetch('/api/v1/disaster-recovery/copilot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: 'La base de datos presenta errores y el streaming está degradado. Analiza las dependencias y prepara una propuesta' })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function loadDrOverviewUI() {
      const out = document.getElementById('disaster-recovery-action-out');
      try {
        const res = await fetch('/api/v1/disaster-recovery/overview');
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function runDisasterRecoveryDemoUI() {
      switchView('disaster-recovery');
      const term = document.getElementById('disaster-recovery-demo-terminal');
      if (!term) return;
      term.textContent = '🔄 Ejecutando Laboratorio de Recuperación Obligatorio de 10 Escenarios (Fase 65)...\\n';
      try {
        const res = await fetch('/api/v1/disaster-recovery/demonstration');
        const json = await res.json();
        if (json.status === 'ok') {
          term.textContent = JSON.stringify(json.data, null, 2);
          showSystemChatNotice('🔄 Laboratorio Fase 65 completado (10/10 escenarios DR y Chaos verificados en staging).');
        }
      } catch (err) {
        term.textContent += 'Error: ' + err.message;
      }
    }
'''

def inject_file(file_path):
    print(f"Inyectando Fase 65 en {file_path}...")
    with open(file_path, 'r', encoding='utf-8') as f:
        html = f.read()

    # 1. Opción en platform-tool-select
    old_opt = '<option value="security-ops">🛡️ AI Security Operations & SOC 45.0 (Fase 64)</option>'
    new_opt = old_opt + '\n              <option value="disaster-recovery">🔄 Enterprise DR, Chaos & HA Center 46.0 (Fase 65)</option>'
    if old_opt in html and 'value="disaster-recovery"' not in html:
        html = html.replace(old_opt, new_opt)
        print("✓ Opción añadida a platform-tool-select")

    # 2. Sección HTML antes de </main>
    if 'id="view-disaster-recovery"' not in html:
        html = html.replace('</main>', DR_SECTION_HTML + '\n  </main>')
        print("✓ Sección #view-disaster-recovery inyectada")

    # 3. Atajo Alt+H
    old_shortcut = "if (e.altKey && (e.key === 'o' || e.key === 'O')) {"
    new_shortcut = """if (e.altKey && (e.key === 'h' || e.key === 'H')) {
          e.preventDefault();
          switchView('disaster-recovery');
          showSystemChatNotice('🔄 Centro de Mando: Enterprise DR, Chaos & HA Center 46.0 abierto (Fase 65).');
          const sel = document.getElementById('platform-tool-select');
          if (sel) sel.value = 'disaster-recovery';
        }
        
        """ + old_shortcut
    if old_shortcut in html and "e.key === 'h' || e.key === 'H'" not in html:
        html = html.replace(old_shortcut, new_shortcut)
        print("✓ Atajo Alt+H registrado")

    # 4. Scripts JS
    if 'function runDisasterRecoveryDemoUI' not in html:
        last_script_idx = html.rfind('</script>')
        if last_script_idx != -1:
            html = html[:last_script_idx] + DR_SCRIPTS_JS + '\n  ' + html[last_script_idx:]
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
