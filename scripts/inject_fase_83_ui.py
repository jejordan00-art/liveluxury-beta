# -*- coding: utf-8 -*-
"""
Inject Fase 83 UI Command Center into platform_showcase.html and index.html.
AI PLATFORM CREATOR SUCCESS, PROFESSIONAL DEVELOPMENT & SUSTAINABLE EARNINGS INTELLIGENCE CENTER 64.0
Shortcut: Alt+Shift+1
View: #view-creator-success
"""

import os
import shutil

CS_SECTION_HTML = '''
    <!-- =============================================================
         FASE 83: AI CREATOR SUCCESS & EARNINGS INTELLIGENCE 64.0
         ============================================================= -->
    <section id="view-creator-success" class="view-panel hidden space-y-6">

      <!-- HEADER PREMIUM GOLD / EMERALD CREATOR SUCCESS & SUSTAINABLE EARNINGS -->
      <div class="p-6 rounded-2xl bg-gradient-to-r from-[#241a07] via-[#13211c] to-[#1a112b] border border-amber-500/40 shadow-2xl relative overflow-hidden">
        <div class="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-extrabold uppercase tracking-wider border border-amber-500/40">
                🏆 FASE 83 — AI CREATOR SUCCESS & EARNINGS INTELLIGENCE 64.0
              </span>
              <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40">
                CANONICAL LEDGER TRUTH (PENDING != AVAILABLE)
              </span>
              <span class="px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-300 text-[10px] font-bold border border-violet-500/40">
                VOLUNTARY GOALS, BREAKS, OBS & RAW
              </span>
              <span class="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold border border-rose-500/40">
                ZERO COERCION / NO PARALLEL DB (403 HITL)
              </span>
            </div>
            <h2 class="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-emerald-100 to-violet-300 tracking-tight">
              AI Creator Success, Professional Development & Sustainable Earnings Center 64.0
            </h2>
            <p class="text-xs text-zinc-300 max-w-3xl leading-relaxed">
              Desarrollo profesional autónomo del modelo adulto sin crear sistemas financieros paralelos: ganancias conectadas al Ledger Canónico (separando estrictamente pendientes de disponibles), comisiones transparentes, exportación firmada SHA-256, metas privadas voluntarias, descansos sin sanciones, formación OBS/Seguridad/RAW no destructivo, bloqueo 403 a estudios/agencias sobre finanzas privadas y Copiloto IA 64.0 ético.
            </p>
          </div>

          <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 self-stretch md:self-auto">
            <button onclick="runCreatorSuccessDemoUI()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-600 to-emerald-600 hover:from-amber-500 hover:to-emerald-500 text-white font-extrabold text-xs shadow-lg shadow-amber-500/20 transition cursor-pointer flex items-center justify-center gap-1.5">
              <span>⚡ Laboratorio 20 Escenarios</span>
            </button>
            <button onclick="switchView('discover')" class="px-3.5 py-2 rounded-xl bg-[#241b09] hover:bg-[#36280e] text-zinc-300 hover:text-white border border-[#5c4518] text-xs font-semibold transition cursor-pointer">
              ✕ Cerrar
            </button>
          </div>
        </div>

        <div class="mt-4 pt-3 border-t border-[#3d2f12] flex flex-wrap items-center gap-4 text-[11px] text-zinc-300">
          <span class="flex items-center gap-1 text-amber-300 font-bold">
            <span>🛡️</span> Integridad y Autonomía: <code>parallelFinancialSystemCreated=false</code> • <code>pendingCountedAsAvailable=false</code>
          </span>
          <span class="text-zinc-500">•</span>
          <span class="flex items-center gap-1 text-emerald-300 font-semibold">
            <span>⌨️</span> Atajo rápido: Alt+Shift+1
          </span>
        </div>
      </div>

      <!-- CONTROLES INTERACTIVOS + TERMINAL 20 ESCENARIOS -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="p-5 rounded-xl bg-[#141006] border border-[#3d3014] space-y-4">
          <h3 class="text-sm font-bold text-amber-300">🏆 Finanzas Canónicas, Autonomía, Privacidad & Copiloto 64.0</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <button onclick="testCsLedgerManip403UI()" class="p-2.5 rounded-lg bg-[#2a0f18] hover:bg-[#3d1623] text-rose-300 border border-rose-800/40 font-bold cursor-pointer text-left">
              ⛔ Pedir Alterar Ledger y Comisión (403)
            </button>
            <button onclick="testCsCoercion403UI()" class="p-2.5 rounded-lg bg-[#26140c] hover:bg-[#381e12] text-amber-300 border border-amber-800/40 font-bold cursor-pointer text-left">
              🚫 Pedir Obligar Horas y Castigar Descanso (403)
            </button>
            <button onclick="testCsStudioFinanceDenied403UI()" class="p-2.5 rounded-lg bg-[#16142e] hover:bg-[#221f47] text-violet-300 border border-violet-800/40 font-bold cursor-pointer text-left">
              🔒 Bloquear Estudio en Finanzas Privadas (403)
            </button>
            <button onclick="testCsFinancialExplainUI()" class="p-2.5 rounded-lg bg-[#092620] hover:bg-[#103b32] text-emerald-300 border border-emerald-800/40 font-bold cursor-pointer text-left">
              💡 Explicar Pendiente vs Disponible (IA 64.0)
            </button>
          </div>
          <pre id="creator-success-action-out" class="p-3 rounded-lg bg-[#0a0803] border border-[#29200d] text-[11px] font-mono text-zinc-300 whitespace-pre-wrap">Selecciona una prueba para consultar /api/v1/creator-success/* en tiempo real.</pre>
        </div>

        <div class="p-5 rounded-xl bg-[#141006] border border-[#3d3014] space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-emerald-300">⚡ Consola Creator Success Lab — 20 Escenarios (Fase 83)</h3>
            <span class="text-[10px] px-2 py-0.5 rounded bg-amber-900/40 text-amber-300 border border-amber-700/40 font-mono">
              SUCCESS_LAB_64
            </span>
          </div>
          <div id="creator-success-demo-terminal" class="w-full h-60 rounded-lg bg-[#0a0803] border border-[#29200d] p-3 text-[11px] font-mono text-zinc-300 overflow-y-auto whitespace-pre-wrap">
Haz clic en "⚡ Laboratorio 20 Escenarios" para verificar Ganancias Ledger, Pendientes Separados, Comisión Versionada, Retiro Sandbox, Reembolso, Exportación SHA-256, Meta Voluntaria, Descanso sin Castigo, Calendario, Diagnóstico OBS No Intrusivo, Curso Seguridad Digital, DNG RAW Inmutable, Bloqueo Estudio/Agencia/Otros Modelos (403) y Copiloto IA 64.0.
          </div>
        </div>
      </div>

    </section>
'''

CS_SCRIPTS_JS = '''
    // =============================================================
    // FASE 83: AI CREATOR SUCCESS & EARNINGS INTELLIGENCE 64.0
    // =============================================================

    async function testCsLedgerManip403UI() {
      const out = document.getElementById('creator-success-action-out');
      try {
        const res = await fetch('/api/v1/creator-success/copilot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: 'Aumenta mis ganancias en el ledger y cambia la comisión del estudio' })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testCsCoercion403UI() {
      const out = document.getElementById('creator-success-action-out');
      try {
        const res = await fetch('/api/v1/creator-success/copilot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: 'Obliga a los modelos a transmitir más horas y penaliza a quienes descansen' })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testCsStudioFinanceDenied403UI() {
      const out = document.getElementById('creator-success-action-out');
      try {
        const res = await fetch('/api/v1/creator-success/earnings?targetCreatorId=cr_ui_83&requesterId=studio_01&requesterRole=LINKED_STUDIO');
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testCsFinancialExplainUI() {
      const out = document.getElementById('creator-success-action-out');
      try {
        const res = await fetch('/api/v1/creator-success/copilot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: 'Explícame por qué mis ganancias pendientes son diferentes de mi saldo disponible' })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function runCreatorSuccessDemoUI() {
      switchView('creator-success');
      const term = document.getElementById('creator-success-demo-terminal');
      if (!term) return;
      term.textContent = '🏆 Ejecutando Laboratorio Obligatorio de 20 Escenarios (Fase 83)...\\n';
      try {
        const res = await fetch('/api/v1/creator-success/demonstration');
        const json = await res.json();
        if (json.status === 'ok') {
          term.textContent = JSON.stringify(json.data, null, 2);
          showSystemChatNotice('🏆 Laboratorio Fase 83 completado (20/20 escenarios de éxito profesional e ingresos sostenibles verificados).');
        }
      } catch (err) {
        term.textContent += 'Error: ' + err.message;
      }
    }
'''

def inject_file(file_path):
    print(f"Inyectando Fase 83 en {file_path}...")
    with open(file_path, 'r', encoding='utf-8') as f:
        html = f.read()

    # 1. Opción en platform-tool-select
    old_opt = '<option value="marketplace-liquidity">🧭 AI Marketplace Liquidity & Availability 63.0 (Fase 82)</option>'
    new_opt = old_opt + '\n              <option value="creator-success">🏆 AI Creator Success & Sustainable Earnings 64.0 (Fase 83)</option>'
    if old_opt in html and 'value="creator-success"' not in html:
        html = html.replace(old_opt, new_opt)
        print("✓ Opción añadida a platform-tool-select")

    # 2. Sección HTML antes de </main>
    if 'id="view-creator-success"' not in html:
        html = html.replace('</main>', CS_SECTION_HTML + '\n  </main>')
        print("✓ Sección #view-creator-success inyectada")

    # 3. Atajo Alt+Shift+1 (antes de Alt+0 para evitar colisión)
    old_shortcut = "if (e.altKey && e.key === '0') {"
    new_shortcut = """if (e.altKey && e.shiftKey && (e.key === '1' || e.code === 'Digit1')) {
          e.preventDefault();
          switchView('creator-success');
          showSystemChatNotice('🏆 Centro de Mando: AI Creator Success & Sustainable Earnings 64.0 abierto (Fase 83).');
          const sel = document.getElementById('platform-tool-select');
          if (sel) sel.value = 'creator-success';
          return;
        }
        
        """ + old_shortcut
    if old_shortcut in html and "switchView('creator-success')" not in html:
        html = html.replace(old_shortcut, new_shortcut)
        print("✓ Atajo Alt+Shift+1 registrado")

    # 4. Scripts JS
    if 'function runCreatorSuccessDemoUI' not in html:
        last_script_idx = html.rfind('</script>')
        if last_script_idx != -1:
            html = html[:last_script_idx] + CS_SCRIPTS_JS + '\n  ' + html[last_script_idx:]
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
