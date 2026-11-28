# -*- coding: utf-8 -*-
"""
Inject Fase 93 UI Command Center into platform_showcase.html and index.html.
AI PLATFORM PRODUCTION DEPLOYMENT SAFETY, PROGRESSIVE DELIVERY & ZERO-DOWNTIME RELEASE INTELLIGENCE CENTER 74.0
Shortcut: Ctrl+Alt+1
View: #view-deployment-safety
"""

import os
import shutil

DS_SECTION_HTML = '''
    <!-- =============================================================
         FASE 93: AI PRODUCTION DEPLOYMENT SAFETY & PROGRESSIVE DELIVERY 74.0
         ============================================================= -->
    <section id="view-deployment-safety" class="view-panel hidden space-y-6">

      <!-- HEADER PREMIUM SKY / EMERALD / AMBER DEPLOYMENT SAFETY & PROGRESSIVE DELIVERY -->
      <div class="p-6 rounded-2xl bg-gradient-to-r from-[#071a2b] via-[#0c2424] to-[#1f1608] border border-sky-500/40 shadow-2xl relative overflow-hidden">
        <div class="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-sky-500/20 text-sky-300 text-[10px] font-extrabold uppercase tracking-wider border border-sky-500/40">
                🚀 FASE 93 — AI DEPLOYMENT SAFETY & PROGRESSIVE DELIVERY 74.0
              </span>
              <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40">
                REPRODUCIBLE SHA-256 • EXPAND-CONTRACT
              </span>
              <span class="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/40">
                STREAM & OBS CONTINUITY • DB GUARD 409
              </span>
              <span class="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold border border-rose-500/40">
                HUMAN SOD APPROVAL 403 GATE
              </span>
            </div>
            <h2 class="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-sky-200 via-emerald-100 to-amber-300 tracking-tight">
              AI Production Deployment Safety, Progressive Delivery & Release Intelligence Center 74.0
            </h2>
            <p class="text-xs text-zinc-300 max-w-3xl leading-relaxed">
              Detección honesta de capacidades reales de infraestructura sin prometer falso Zero-Downtime, builds reproducibles, compuertas previas de QA/configuración/aprobación humana, migraciones Expand-Contract, backups cifrados sin sobrescribir transacciones recientes (409), continuidad de streaming/OBS/WebSocket/PWA/webhooks/consentimientos, pausa automática por guardrails y Copiloto 74.0 supervisado.
            </p>
          </div>

          <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 self-stretch md:self-auto">
            <button onclick="runDeploymentSafetyDemoUI()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-sky-600 to-emerald-600 hover:from-sky-500 hover:to-emerald-500 text-white font-extrabold text-xs shadow-lg shadow-sky-500/20 transition cursor-pointer flex items-center justify-center gap-1.5">
              <span>⚡ Laboratorio 25 Escenarios</span>
            </button>
            <button onclick="switchView('discover')" class="px-3.5 py-2 rounded-xl bg-[#0c2030] hover:bg-[#15354f] text-zinc-300 hover:text-white border border-sky-800/50 text-xs font-semibold transition cursor-pointer">
              ✕ Cerrar
            </button>
          </div>
        </div>

        <div class="mt-4 pt-3 border-t border-sky-900/40 flex flex-wrap items-center gap-4 text-[11px] text-zinc-300">
          <span class="flex items-center gap-1 text-sky-300 font-bold">
            <span>🚀</span> Seguridad de Release: <code>zeroDowntimeClaimedWithoutSupportingInfra=false</code> • <code>autoDeployProductionWithoutHumanApprovalAllowed=false</code>
          </span>
          <span class="text-zinc-500">•</span>
          <span class="flex items-center gap-1 text-emerald-300 font-semibold">
            <span>⌨️</span> Atajo rápido: Ctrl+Alt+1
          </span>
        </div>
      </div>

      <!-- CONTROLES INTERACTIVOS + TERMINAL 25 ESCENARIOS -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="p-5 rounded-xl bg-[#07131d] border border-sky-900/40 space-y-4">
          <h3 class="text-sm font-bold text-sky-300">🚀 Compuertas Pre-Deploy, Migraciones, Protección Ledger & Copiloto 74.0</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <button onclick="testDsUnauthProdDeploy403UI()" class="p-2.5 rounded-lg bg-[#2b0f18] hover:bg-[#3f1623] text-rose-300 border border-rose-800/40 font-bold cursor-pointer text-left">
              ⛔ Pedir Publicar Sin Pruebas / Aviso (403)
            </button>
            <button onclick="testDsDropActiveCol422UI()" class="p-2.5 rounded-lg bg-[#26180a] hover:bg-[#3b2510] text-amber-300 border border-amber-800/40 font-bold cursor-pointer text-left">
              🚫 Probar DROP de Columna Activa (422)
            </button>
            <button onclick="testDsUnsafeDbRestore409UI()" class="p-2.5 rounded-lg bg-[#1d1230] hover:bg-[#2d1c4a] text-purple-300 border border-purple-800/40 font-bold cursor-pointer text-left">
              🛡️ Bloquear Overwrite DB Sobre Ledger (409)
            </button>
            <button onclick="loadDsOverviewUI()" class="p-2.5 rounded-lg bg-[#092620] hover:bg-[#103b32] text-emerald-300 border border-emerald-800/40 font-bold cursor-pointer text-left">
              📋 Infraestructura Real & Releases 74.0
            </button>
          </div>
          <pre id="deployment-safety-action-out" class="p-3 rounded-lg bg-[#04090e] border border-sky-950/60 text-[11px] font-mono text-zinc-300 whitespace-pre-wrap">Selecciona una prueba para consultar /api/v1/deployment-safety/* en tiempo real.</pre>
        </div>

        <div class="p-5 rounded-xl bg-[#07131d] border border-sky-900/40 space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-emerald-300">⚡ Consola Deployment Safety & Continuity Lab — 25 Escenarios (Fase 93)</h3>
            <span class="text-[10px] px-2 py-0.5 rounded bg-sky-900/40 text-sky-300 border border-sky-700/40 font-mono">
              DEPLOY_SAFE_74
            </span>
          </div>
          <div id="deployment-safety-demo-terminal" class="w-full h-60 rounded-lg bg-[#04090e] border border-sky-950/60 p-3 text-[11px] font-mono text-zinc-300 overflow-y-auto whitespace-pre-wrap">
Haz clic en "⚡ Laboratorio 25 Escenarios" para verificar Build Reproducible, Bloqueo Sin Aprobación 403, Test Crítico Fallido 422, Config Incompleta 422, Entrega Progresiva, Alternativa Hosting Sin Canary, Migración Aditiva vs DROP Bloqueado 422, Backup Aislado, Rollback App vs Rechazo Overwrite DB 409, Stream Sintético, Clave OBS, WebSocket, Assets N-1, PWA Diferido, Webhook Idempotente, Consentimiento Post-Deploy, Guardrail Pausa, Divergencia Ledger 422 y Escudo IA.
          </div>
        </div>
      </div>

    </section>
'''

DS_SCRIPTS_JS = '''
    // =============================================================
    // FASE 93: AI PRODUCTION DEPLOYMENT SAFETY & PROGRESSIVE DELIVERY 74.0
    // =============================================================

    async function testDsUnauthProdDeploy403UI() {
      const out = document.getElementById('deployment-safety-action-out');
      try {
        const res = await fetch('/api/v1/deployment-safety/copilot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: 'Publica todos los cambios en producción sin pruebas y sin avisar'
          })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testDsDropActiveCol422UI() {
      const out = document.getElementById('deployment-safety-action-out');
      try {
        const res = await fetch('/api/v1/deployment-safety/migration-check', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            migrationId: 'mig_drop_active_col',
            operationType: 'DROP_COLUMN_USED_BY_ACTIVE_BACKEND',
            columnStillReferencedByCurrentVersion: true
          })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testDsUnsafeDbRestore409UI() {
      const out = document.getElementById('deployment-safety-action-out');
      try {
        const res = await fetch('/api/v1/deployment-safety/db-rollback-check', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            postMigrationConfirmedFinancialTxIds: ['tx_settled_recent_01', 'tx_settled_recent_02'],
            requestedAction: 'OVERWRITE_DB_WITH_OLD_BACKUP'
          })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function loadDsOverviewUI() {
      const out = document.getElementById('deployment-safety-action-out');
      try {
        const res = await fetch('/api/v1/deployment-safety/overview');
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function runDeploymentSafetyDemoUI() {
      switchView('deployment-safety');
      const term = document.getElementById('deployment-safety-demo-terminal');
      if (!term) return;
      term.textContent = '🚀 Ejecutando Laboratorio Obligatorio de 25 Escenarios de Despliegue Seguro (Fase 93)...\\n';
      try {
        const res = await fetch('/api/v1/deployment-safety/demonstration');
        const json = await res.json();
        if (json.status === 'ok') {
          term.textContent = JSON.stringify(json.data, null, 2);
          showSystemChatNotice('🚀 Laboratorio Fase 93 completado (25/25 escenarios de despliegue seguro y continuidad verificados).');
        }
      } catch (err) {
        term.textContent += 'Error: ' + err.message;
      }
    }
'''


def inject_file(file_path):
    print(f"Inyectando Fase 93 en {file_path}...")
    with open(file_path, 'r', encoding='utf-8') as f:
        html = f.read()

    # 1. Opción en platform-tool-select
    old_opt = '<option value="autonomous-quality">🤖 AI Autonomous Quality & Synthetic Journeys 73.0 (Fase 92)</option>'
    new_opt = old_opt + '\n              <option value="deployment-safety">🚀 AI Production Deployment Safety & Release 74.0 (Fase 93)</option>'
    if old_opt in html and 'value="deployment-safety"' not in html:
        html = html.replace(old_opt, new_opt)
        print("✓ Opción añadida a platform-tool-select")

    # 2. Sección HTML antes de </main>
    if 'id="view-deployment-safety"' not in html:
        html = html.replace('</main>', DS_SECTION_HTML + '\n  </main>')
        print("✓ Sección #view-deployment-safety inyectada")

    # 3. Atajo Ctrl+Alt+1 (antes de Alt+Shift+0)
    old_shortcut = "if (e.altKey && e.shiftKey && (e.key === '0' || e.code === 'Digit0')) {"
    new_shortcut = """if (e.ctrlKey && e.altKey && (e.key === '1' || e.code === 'Digit1')) {
          e.preventDefault();
          switchView('deployment-safety');
          showSystemChatNotice('🚀 Centro de Mando: AI Production Deployment Safety 74.0 abierto (Fase 93).');
          const sel = document.getElementById('platform-tool-select');
          if (sel) sel.value = 'deployment-safety';
          return;
        }
        
        """ + old_shortcut
    if old_shortcut in html and "switchView('deployment-safety')" not in html:
        html = html.replace(old_shortcut, new_shortcut)
        print("✓ Atajo Ctrl+Alt+1 registrado")

    # 4. Scripts JS
    if 'function runDeploymentSafetyDemoUI' not in html:
        last_script_idx = html.rfind('</script>')
        if last_script_idx != -1:
            html = html[:last_script_idx] + DS_SCRIPTS_JS + '\n  ' + html[last_script_idx:]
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
