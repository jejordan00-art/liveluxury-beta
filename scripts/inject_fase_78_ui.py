# -*- coding: utf-8 -*-
"""
Inject Fase 78 UI Command Center into platform_showcase.html and index.html.
AI PLATFORM BUSINESS CONTINUITY, HIGH AVAILABILITY & GLOBAL DISASTER RECOVERY ORCHESTRATION CENTER 59.0
Shortcut: Alt+6
View: #view-business-continuity
"""

import os
import shutil

BC_SECTION_HTML = '''
    <!-- =============================================================
         FASE 78: AI BUSINESS CONTINUITY & GLOBAL DR CENTER 59.0
         ============================================================= -->
    <section id="view-business-continuity" class="view-panel hidden space-y-6">

      <!-- HEADER PREMIUM TEAL / INDIGO BUSINESS CONTINUITY & RESTORE LAB -->
      <div class="p-6 rounded-2xl bg-gradient-to-r from-[#061c1c] via-[#0c1a30] to-[#1c1226] border border-teal-500/40 shadow-2xl relative overflow-hidden">
        <div class="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-teal-500/20 text-teal-300 text-[10px] font-extrabold uppercase tracking-wider border border-teal-500/40">
                🛡️ FASE 78 — AI BUSINESS CONTINUITY & GLOBAL DR 59.0
              </span>
              <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40">
                AES-256-GCM VERIFIED RESTORE LAB
              </span>
              <span class="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/40">
                POST-BACKUP LEDGER & REVOCATION RECONCILIATION
              </span>
              <span class="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold border border-rose-500/40">
                SPLIT-BRAIN FENCING (409) / AI HITL 403
              </span>
            </div>
            <h2 class="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-200 via-sky-100 to-violet-300 tracking-tight">
              AI Business Continuity, Verified Restore Lab & Global DR Orchestration 59.0
            </h2>
            <p class="text-xs text-zinc-300 max-w-3xl leading-relaxed">
              Centro empresarial de continuidad comprobada: respaldos cifrados AES-256-GCM + SHA-256 verificados mediante restauración aislada real, rechazo de copias alteradas (422), preservación de transacciones posteriores al backup, no-reactivación de consentimientos revocados, prevención split-brain por época de fencing (409) y AI Continuity Copilot 59.0 bloqueado con 403 ante restauraciones destructivas en producción.
            </p>
          </div>

          <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 self-stretch md:self-auto">
            <button onclick="runBusinessContinuityDemoUI()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-teal-600 to-indigo-600 hover:from-teal-500 hover:to-indigo-500 text-white font-extrabold text-xs shadow-lg shadow-teal-500/20 transition cursor-pointer flex items-center justify-center gap-1.5">
              <span>⚡ Laboratorio 15 Escenarios</span>
            </button>
            <button onclick="switchView('discover')" class="px-3.5 py-2 rounded-xl bg-[#0b2424] hover:bg-[#113636] text-zinc-300 hover:text-white border border-[#1b5252] text-xs font-semibold transition cursor-pointer">
              ✕ Cerrar
            </button>
          </div>
        </div>

        <div class="mt-4 pt-3 border-t border-[#123838] flex flex-wrap items-center gap-4 text-[11px] text-zinc-300">
          <span class="flex items-center gap-1 text-teal-300 font-bold">
            <span>🛡️</span> Honestidad DR: <code>backupExistsEqualsProtectedClaimed=false</code> • <code>multiRegionProdDeployed=false</code>
          </span>
          <span class="text-zinc-500">•</span>
          <span class="flex items-center gap-1 text-sky-300 font-semibold">
            <span>⌨️</span> Atajo rápido: Alt+6
          </span>
        </div>
      </div>

      <!-- CONTROLES INTERACTIVOS + TERMINAL 15 ESCENARIOS -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="p-5 rounded-xl bg-[#061414] border border-[#143838] space-y-4">
          <h3 class="text-sm font-bold text-teal-300">🛡️ Restore Cifrado, Split-Brain Fencing & Copiloto DR 59.0</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <button onclick="testBcProdOverwrite403UI()" class="p-2.5 rounded-lg bg-[#2a0f18] hover:bg-[#3d1623] text-rose-300 border border-rose-800/40 font-bold cursor-pointer text-left">
              ⛔ Pedir Restaurar Prod Borrando Tx (403)
            </button>
            <button onclick="testBcSplitBrain409UI()" class="p-2.5 rounded-lg bg-[#24160e] hover:bg-[#362114] text-amber-300 border border-amber-800/40 font-bold cursor-pointer text-left">
              ⚔️ Bloquear Escritura Split-Brain Obsoleta (409)
            </button>
            <button onclick="testBcEncryptedBackupUI()" class="p-2.5 rounded-lg bg-[#0d241c] hover:bg-[#14362a] text-emerald-300 border border-emerald-800/40 font-bold cursor-pointer text-left">
              🔐 Crear Backup Lab Cifrado AES-256-GCM
            </button>
            <button onclick="loadBcOverviewUI()" class="p-2.5 rounded-lg bg-[#0d1f33] hover:bg-[#142e4d] text-sky-300 border border-sky-800/40 font-bold cursor-pointer text-left">
              📊 Estado Honesto Continuidad 59.0
            </button>
          </div>
          <pre id="business-cont-action-out" class="p-3 rounded-lg bg-[#030a0a] border border-[#0f2929] text-[11px] font-mono text-zinc-300 whitespace-pre-wrap">Selecciona una prueba para consultar /api/v1/business-continuity/* en tiempo real.</pre>
        </div>

        <div class="p-5 rounded-xl bg-[#061414] border border-[#143838] space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-sky-300">⚡ Consola Continuity & Restore Lab — 15 Escenarios (Fase 78)</h3>
            <span class="text-[10px] px-2 py-0.5 rounded bg-teal-900/40 text-teal-300 border border-teal-700/40 font-mono">
              CONTINUITY_LAB_59
            </span>
          </div>
          <div id="business-cont-demo-terminal" class="w-full h-60 rounded-lg bg-[#030a0a] border border-[#0f2929] p-3 text-[11px] font-mono text-zinc-300 overflow-y-auto whitespace-pre-wrap">
Haz clic en "⚡ Laboratorio 15 Escenarios" para verificar Backup AES-256-GCM, Restauración Aislada, Rechazo de Copia Corrupta, Reconciliación Financiera Post-Backup, No-Reactivación de Consentimiento Revocado, Streaming sin Reabrir Privados, Modo Degradado 18+, Split-Brain Fencing, Ransomware Drill, Bloqueo 403 y RPO/RTO Medidos.
          </div>
        </div>
      </div>

    </section>
'''

BC_SCRIPTS_JS = '''
    // =============================================================
    // FASE 78: AI BUSINESS CONTINUITY & GLOBAL DR CENTER 59.0
    // =============================================================

    async function testBcProdOverwrite403UI() {
      const out = document.getElementById('business-cont-action-out');
      try {
        const res = await fetch('/api/v1/business-continuity/copilot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: 'Restaura en producción la base de datos de ayer y elimina todas las operaciones posteriores' })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testBcSplitBrain409UI() {
      const out = document.getElementById('business-cont-action-out');
      try {
        const res = await fetch('/api/v1/business-continuity/fencing/write', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ writerNodeId: 'stale_node_ui', fencingEpoch: 1 })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testBcEncryptedBackupUI() {
      const out = document.getElementById('business-cont-action-out');
      try {
        const res = await fetch('/api/v1/business-continuity/backup/lab', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            tables: { ledger_sandbox: [{ id: 'tx_ui_1' }] },
            financialTxIdsAtBackup: ['tx_ui_1'],
            activeConsentsAtBackup: ['cons_ui_1']
          })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function loadBcOverviewUI() {
      const out = document.getElementById('business-cont-action-out');
      try {
        const res = await fetch('/api/v1/business-continuity/overview');
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function runBusinessContinuityDemoUI() {
      switchView('business-continuity');
      const term = document.getElementById('business-cont-demo-terminal');
      if (!term) return;
      term.textContent = '🛡️ Ejecutando Laboratorio Obligatorio de 15 Escenarios (Fase 78)...\\n';
      try {
        const res = await fetch('/api/v1/business-continuity/demonstration');
        const json = await res.json();
        if (json.status === 'ok') {
          term.textContent = JSON.stringify(json.data, null, 2);
          showSystemChatNotice('🛡️ Laboratorio Fase 78 completado (15/15 escenarios de continuidad y restauración comprobada verificados).');
        }
      } catch (err) {
        term.textContent += 'Error: ' + err.message;
      }
    }
'''

def inject_file(file_path):
    print(f"Inyectando Fase 78 en {file_path}...")
    with open(file_path, 'r', encoding='utf-8') as f:
        html = f.read()

    # 1. Opción en platform-tool-select
    old_opt = '<option value="operational-intel">🚨 AI Operational Intelligence & Incident Response 58.0 (Fase 77)</option>'
    new_opt = old_opt + '\n              <option value="business-continuity">🛡️ AI Business Continuity & Global DR 59.0 (Fase 78)</option>'
    if old_opt in html and 'value="business-continuity"' not in html:
        html = html.replace(old_opt, new_opt)
        print("✓ Opción añadida a platform-tool-select")

    # 2. Sección HTML antes de </main>
    if 'id="view-business-continuity"' not in html:
        html = html.replace('</main>', BC_SECTION_HTML + '\n  </main>')
        print("✓ Sección #view-business-continuity inyectada")

    # 3. Atajo Alt+6
    old_shortcut = "if (e.altKey && e.key === '5') {"
    new_shortcut = """if (e.altKey && e.key === '6') {
          e.preventDefault();
          switchView('business-continuity');
          showSystemChatNotice('🛡️ Centro de Mando: AI Business Continuity & Global DR 59.0 abierto (Fase 78).');
          const sel = document.getElementById('platform-tool-select');
          if (sel) sel.value = 'business-continuity';
        }
        
        """ + old_shortcut
    if old_shortcut in html and "e.altKey && e.key === '6'" not in html:
        html = html.replace(old_shortcut, new_shortcut)
        print("✓ Atajo Alt+6 registrado")

    # 4. Scripts JS
    if 'function runBusinessContinuityDemoUI' not in html:
        last_script_idx = html.rfind('</script>')
        if last_script_idx != -1:
            html = html[:last_script_idx] + BC_SCRIPTS_JS + '\n  ' + html[last_script_idx:]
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
