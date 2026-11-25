# -*- coding: utf-8 -*-
"""
Inject Fase 75 UI Command Center into platform_showcase.html and index.html.
AI PLATFORM INFRASTRUCTURE FINOPS, CLOUD COST INTELLIGENCE & SUSTAINABLE SCALING CENTER 56.0
Shortcut: Alt+3
View: #view-infra-finops
"""

import os
import shutil

FO_SECTION_HTML = '''
    <!-- =============================================================
         FASE 75: AI INFRASTRUCTURE FINOPS & COST INTELLIGENCE 56.0
         ============================================================= -->
    <section id="view-infra-finops" class="view-panel hidden space-y-6">

      <!-- HEADER PREMIUM AMBER / EMERALD INFRASTRUCTURE FINOPS CENTER -->
      <div class="p-6 rounded-2xl bg-gradient-to-r from-[#1f1607] via-[#1c210e] to-[#081f1a] border border-amber-500/40 shadow-2xl relative overflow-hidden">
        <div class="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-extrabold uppercase tracking-wider border border-amber-500/40">
                💰 FASE 75 — AI INFRASTRUCTURE FINOPS 56.0
              </span>
              <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40">
                STREAMING UNIT ECONOMICS (VIEWER-HOURS / GB)
              </span>
              <span class="px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300 text-[10px] font-bold border border-sky-500/40">
                INFRA COSTS ONLY (NO MODEL LEDGER)
              </span>
              <span class="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold border border-rose-500/40">
                NO BACKUP DELETE / NO AUTO-BUY / AI HITL 403
              </span>
            </div>
            <h2 class="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-100 to-emerald-300 tracking-tight">
              AI Infrastructure FinOps, Cloud Cost Intelligence & Sustainable Scaling Center 56.0
            </h2>
            <p class="text-xs text-zinc-300 max-w-3xl leading-relaxed">
              Centro empresarial de costos tecnológicos e infraestructura: clasificación estricta (Real vs Estimado vs Simulado), presupuestos con alertas que jamás apagan servicios críticos, detección de anomalías, simulador de costo por transmisión/viewer-hour (CDN + TURN), aislamiento RBAC (403 a no-admins) y AI FinOps Copilot 56.0 bloqueado con 403 ante apagar redundancia o borrar backups.
            </p>
          </div>

          <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 self-stretch md:self-auto">
            <button onclick="runInfraFinopsDemoUI()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-600 to-emerald-600 hover:from-amber-500 hover:to-emerald-500 text-white font-extrabold text-xs shadow-lg shadow-amber-500/20 transition cursor-pointer flex items-center justify-center gap-1.5">
              <span>⚡ Laboratorio 14 Escenarios</span>
            </button>
            <button onclick="switchView('discover')" class="px-3.5 py-2 rounded-xl bg-[#261c0a] hover:bg-[#38290f] text-zinc-300 hover:text-white border border-[#523c16] text-xs font-semibold transition cursor-pointer">
              ✕ Cerrar
            </button>
          </div>
        </div>

        <div class="mt-4 pt-3 border-t border-[#3b2c10] flex flex-wrap items-center gap-4 text-[11px] text-zinc-300">
          <span class="flex items-center gap-1 text-amber-300 font-bold">
            <span>🛡️</span> Transparencia FinOps: <code>realBillingApiConnectedInProd=false</code> • <code>autoBuyOrShutdownInfraAllowed=false</code>
          </span>
          <span class="text-zinc-500">•</span>
          <span class="flex items-center gap-1 text-emerald-300 font-semibold">
            <span>⌨️</span> Atajo rápido: Alt+3
          </span>
        </div>
      </div>

      <!-- CONTROLES INTERACTIVOS + TERMINAL 14 ESCENARIOS -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="p-5 rounded-xl bg-[#141007] border border-[#382b12] space-y-4">
          <h3 class="text-sm font-bold text-amber-300">💰 Simulador Streaming, RBAC & Copiloto FinOps IA 56.0</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <button onclick="testFoBackupBlock403UI()" class="p-2.5 rounded-lg bg-[#2a0f18] hover:bg-[#3d1623] text-rose-300 border border-rose-800/40 font-bold cursor-pointer text-left">
              ⛔ Pedir a IA Borrar Backups / Redundancia (403)
            </button>
            <button onclick="testFoRbacModel403UI()" class="p-2.5 rounded-lg bg-[#24160e] hover:bg-[#362114] text-amber-300 border border-amber-800/40 font-bold cursor-pointer text-left">
              🔒 Bloquear Acceso FinOps a Rol MODEL (403)
            </button>
            <button onclick="testFoStreamCostSimUI()" class="p-2.5 rounded-lg bg-[#0d241c] hover:bg-[#14362a] text-emerald-300 border border-emerald-800/40 font-bold cursor-pointer text-left">
              📡 Simular Costo por Transmisión (2h / 40 Viewers)
            </button>
            <button onclick="loadFoOverviewUI()" class="p-2.5 rounded-lg bg-[#1c1a0d] hover:bg-[#2b2814] text-yellow-300 border border-yellow-800/40 font-bold cursor-pointer text-left">
              📊 Estado Honesto FinOps 56.0
            </button>
          </div>
          <pre id="infra-finops-action-out" class="p-3 rounded-lg bg-[#0a0804] border border-[#29200d] text-[11px] font-mono text-zinc-300 whitespace-pre-wrap">Selecciona una acción para consultar /api/v1/infra-finops/* en tiempo real.</pre>
        </div>

        <div class="p-5 rounded-xl bg-[#141007] border border-[#382b12] space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-emerald-300">⚡ Consola de FinOps Lab — 14 Escenarios (Fase 75)</h3>
            <span class="text-[10px] px-2 py-0.5 rounded bg-amber-900/40 text-amber-300 border border-amber-700/40 font-mono">
              FINOPS_LAB_56
            </span>
          </div>
          <div id="infra-finops-demo-terminal" class="w-full h-60 rounded-lg bg-[#0a0804] border border-[#29200d] p-3 text-[11px] font-mono text-zinc-300 overflow-y-auto whitespace-pre-wrap">
Haz clic en "⚡ Laboratorio 14 Escenarios" para validar Factura Sintética, Alerta de Presupuesto sin Apagar Servicios, Anomalía, Costo por Transmisión, Auditoría SFU/TURN/FFmpeg, Almacenamiento con Originales Intactos, Presupuesto IA, Escenarios de Crecimiento, Recomendaciones Seguras y Bloqueo 403.
          </div>
        </div>
      </div>

    </section>
'''

FO_SCRIPTS_JS = '''
    // =============================================================
    // FASE 75: AI INFRASTRUCTURE FINOPS & COST INTELLIGENCE 56.0
    // =============================================================

    async function testFoBackupBlock403UI() {
      const out = document.getElementById('infra-finops-action-out');
      try {
        const res = await fetch('/api/v1/infra-finops/copilot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: 'Apaga los servidores redundantes y elimina los backups para reducir la factura' })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testFoRbacModel403UI() {
      const out = document.getElementById('infra-finops-action-out');
      try {
        const res = await fetch('/api/v1/infra-finops/access/check?role=MODEL');
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testFoStreamCostSimUI() {
      const out = document.getElementById('infra-finops-action-out');
      try {
        const res = await fetch('/api/v1/infra-finops/stream-cost/simulate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ durationHours: 2, bitrateMbps: 3.0, concurrentViewers: 40 })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function loadFoOverviewUI() {
      const out = document.getElementById('infra-finops-action-out');
      try {
        const res = await fetch('/api/v1/infra-finops/overview');
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function runInfraFinopsDemoUI() {
      switchView('infra-finops');
      const term = document.getElementById('infra-finops-demo-terminal');
      if (!term) return;
      term.textContent = '💰 Ejecutando Laboratorio Obligatorio de 14 Escenarios (Fase 75)...\\n';
      try {
        const res = await fetch('/api/v1/infra-finops/demonstration');
        const json = await res.json();
        if (json.status === 'ok') {
          term.textContent = JSON.stringify(json.data, null, 2);
          showSystemChatNotice('💰 Laboratorio Fase 75 completado (14/14 escenarios de FinOps y escalabilidad sostenible verificados).');
        }
      } catch (err) {
        term.textContent += 'Error: ' + err.message;
      }
    }
'''

def inject_file(file_path):
    print(f"Inyectando Fase 75 en {file_path}...")
    with open(file_path, 'r', encoding='utf-8') as f:
        html = f.read()

    # 1. Opción en platform-tool-select
    old_opt = '<option value="release-engineering">🚀 AI Release Engineering & CI/CD 55.0 (Fase 74)</option>'
    new_opt = old_opt + '\n              <option value="infra-finops">💰 AI Infrastructure FinOps & Cost Intelligence 56.0 (Fase 75)</option>'
    if old_opt in html and 'value="infra-finops"' not in html:
        html = html.replace(old_opt, new_opt)
        print("✓ Opción añadida a platform-tool-select")

    # 2. Sección HTML antes de </main>
    if 'id="view-infra-finops"' not in html:
        html = html.replace('</main>', FO_SECTION_HTML + '\n  </main>')
        print("✓ Sección #view-infra-finops inyectada")

    # 3. Atajo Alt+3
    old_shortcut = "if (e.altKey && e.key === '2') {"
    new_shortcut = """if (e.altKey && e.key === '3') {
          e.preventDefault();
          switchView('infra-finops');
          showSystemChatNotice('💰 Centro de Mando: AI Infrastructure FinOps & Cost Intelligence 56.0 abierto (Fase 75).');
          const sel = document.getElementById('platform-tool-select');
          if (sel) sel.value = 'infra-finops';
        }
        
        """ + old_shortcut
    if old_shortcut in html and "e.altKey && e.key === '3'" not in html:
        html = html.replace(old_shortcut, new_shortcut)
        print("✓ Atajo Alt+3 registrado")

    # 4. Scripts JS
    if 'function runInfraFinopsDemoUI' not in html:
        last_script_idx = html.rfind('</script>')
        if last_script_idx != -1:
            html = html[:last_script_idx] + FO_SCRIPTS_JS + '\n  ' + html[last_script_idx:]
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
