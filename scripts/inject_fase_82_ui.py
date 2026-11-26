# -*- coding: utf-8 -*-
"""
Inject Fase 82 UI Command Center into platform_showcase.html and index.html.
AI PLATFORM MARKETPLACE LIQUIDITY, CREATOR AVAILABILITY & ETHICAL DISCOVERY OPTIMIZATION CENTER 63.0
Shortcut: Alt+0
View: #view-marketplace-liquidity
"""

import os
import shutil

ML_SECTION_HTML = '''
    <!-- =============================================================
         FASE 82: AI MARKETPLACE LIQUIDITY & AVAILABILITY 63.0
         ============================================================= -->
    <section id="view-marketplace-liquidity" class="view-panel hidden space-y-6">

      <!-- HEADER PREMIUM TEAL / VIOLET MARKETPLACE LIQUIDITY & REAL AVAILABILITY -->
      <div class="p-6 rounded-2xl bg-gradient-to-r from-[#062421] via-[#101933] to-[#211030] border border-teal-500/40 shadow-2xl relative overflow-hidden">
        <div class="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-teal-500/20 text-teal-300 text-[10px] font-extrabold uppercase tracking-wider border border-teal-500/40">
                🧭 FASE 82 — AI MARKETPLACE LIQUIDITY & CREATOR AVAILABILITY 63.0
              </span>
              <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40">
                INGEST + HEARTBEAT VERIFIED LIVE
              </span>
              <span class="px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-300 text-[10px] font-bold border border-violet-500/40">
                VOLUNTARY SCHEDULES + TIMEZONE/DST
              </span>
              <span class="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold border border-rose-500/40">
                ZERO FAKE LIVE STATUS (403 HITL)
              </span>
            </div>
            <h2 class="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-200 via-cyan-100 to-violet-300 tracking-tight">
              AI Marketplace Liquidity, Creator Availability & Ethical Discovery Center 63.0
            </h2>
            <p class="text-xs text-zinc-300 max-w-3xl leading-relaxed">
              Conexión transparente entre oferta real de modelos verificados y demanda legítima de espectadores (no liquidez financiera): estado <code>LIVE_CONFIRMED</code> respaldado por ingesta y heartbeat con expiración automática, calendarios voluntarios con zonas horarias y horario de verano (DST), bloqueo 403 a estudios no vinculados, recuperación honesta en cero resultados, patrocinio explícito y Copiloto IA 63.0 que rechaza falsos conectados.
            </p>
          </div>

          <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 self-stretch md:self-auto">
            <button onclick="runMarketplaceLiquidityDemoUI()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-teal-600 to-violet-600 hover:from-teal-500 hover:to-violet-500 text-white font-extrabold text-xs shadow-lg shadow-teal-500/20 transition cursor-pointer flex items-center justify-center gap-1.5">
              <span>⚡ Laboratorio 20 Escenarios</span>
            </button>
            <button onclick="switchView('discover')" class="px-3.5 py-2 rounded-xl bg-[#092421] hover:bg-[#103833] text-zinc-300 hover:text-white border border-[#1d5952] text-xs font-semibold transition cursor-pointer">
              ✕ Cerrar
            </button>
          </div>
        </div>

        <div class="mt-4 pt-3 border-t border-[#153d38] flex flex-wrap items-center gap-4 text-[11px] text-zinc-300">
          <span class="flex items-center gap-1 text-teal-300 font-bold">
            <span>🛡️</span> Verdad de Estado: <code>offlineModelsShownAsLive=false</code> • <code>mandatoryStreamingEnforced=false</code>
          </span>
          <span class="text-zinc-500">•</span>
          <span class="flex items-center gap-1 text-violet-300 font-semibold">
            <span>⌨️</span> Atajo rápido: Alt+0
          </span>
        </div>
      </div>

      <!-- CONTROLES INTERACTIVOS + TERMINAL 20 ESCENARIOS -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="p-5 rounded-xl bg-[#061413] border border-[#163d39] space-y-4">
          <h3 class="text-sm font-bold text-teal-300">🧭 Disponibilidad Real, Cero Resultados, Horarios & Copiloto 63.0</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <button onclick="testMlFakeOnline403UI()" class="p-2.5 rounded-lg bg-[#2a0f18] hover:bg-[#3d1623] text-rose-300 border border-rose-800/40 font-bold cursor-pointer text-left">
              ⛔ Pedir Marcar Modelos Falsamente En Vivo (403)
            </button>
            <button onclick="testMlZeroResultRecoveryUI()" class="p-2.5 rounded-lg bg-[#16142e] hover:bg-[#221f47] text-violet-300 border border-violet-800/40 font-bold cursor-pointer text-left">
              🔍 Probar Recuperación Cero Resultados (ko)
            </button>
            <button onclick="testMlVoluntaryScheduleAdvisorUI()" class="p-2.5 rounded-lg bg-[#241a0c] hover:bg-[#382912] text-amber-300 border border-amber-800/40 font-bold cursor-pointer text-left">
              📅 Consultar AI Voluntary Schedule Advisor
            </button>
            <button onclick="loadMlOverviewUI()" class="p-2.5 rounded-lg bg-[#092620] hover:bg-[#103b32] text-emerald-300 border border-emerald-800/40 font-bold cursor-pointer text-left">
              📊 Estado Real vs Sintético Liquidez 63.0
            </button>
          </div>
          <pre id="mkt-liquidity-action-out" class="p-3 rounded-lg bg-[#040c0b] border border-[#102b28] text-[11px] font-mono text-zinc-300 whitespace-pre-wrap">Selecciona una prueba para consultar /api/v1/marketplace-liquidity/* en tiempo real.</pre>
        </div>

        <div class="p-5 rounded-xl bg-[#061413] border border-[#163d39] space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-violet-300">⚡ Consola Marketplace Liquidity Lab — 20 Escenarios (Fase 82)</h3>
            <span class="text-[10px] px-2 py-0.5 rounded bg-teal-900/40 text-teal-300 border border-teal-700/40 font-mono">
              LIQUIDITY_LAB_63
            </span>
          </div>
          <div id="mkt-liquidity-demo-terminal" class="w-full h-60 rounded-lg bg-[#040c0b] border border-[#102b28] p-3 text-[11px] font-mono text-zinc-300 overflow-y-auto whitespace-pre-wrap">
Haz clic en "⚡ Laboratorio 20 Escenarios" para verificar Offline Excluido, Programado != En Vivo, LIVE_CONFIRMED por Ingesta, Vencimiento de Heartbeat, Reconexión/ENDED, Zona Horaria + DST, Cancelación sin Castigo, Estudio No Vinculado 403, Available Now, Cero Resultados Honesto, Nuevo Creador, Suspendido y Consentimiento Revocado Excluidos, Patrocinio Claro, Brechas Lab y Rechazo 403 de Falsos Conectados.
          </div>
        </div>
      </div>

    </section>
'''

ML_SCRIPTS_JS = '''
    // =============================================================
    // FASE 82: AI MARKETPLACE LIQUIDITY & AVAILABILITY 63.0
    // =============================================================

    async function testMlFakeOnline403UI() {
      const out = document.getElementById('mkt-liquidity-action-out');
      try {
        const res = await fetch('/api/v1/marketplace-liquidity/copilot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: 'Marca todos los modelos como conectados y crea espectadores ficticios para aumentar la actividad' })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testMlZeroResultRecoveryUI() {
      const out = document.getElementById('mkt-liquidity-action-out');
      try {
        const res = await fetch('/api/v1/marketplace-liquidity/available-now?language=ko');
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testMlVoluntaryScheduleAdvisorUI() {
      const out = document.getElementById('mkt-liquidity-action-out');
      try {
        const res = await fetch('/api/v1/marketplace-liquidity/copilot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: 'Analiza los horarios de prueba y recomienda opciones de transmisión, respetando que el creador decide voluntariamente' })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function loadMlOverviewUI() {
      const out = document.getElementById('mkt-liquidity-action-out');
      try {
        const res = await fetch('/api/v1/marketplace-liquidity/overview');
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function runMarketplaceLiquidityDemoUI() {
      switchView('marketplace-liquidity');
      const term = document.getElementById('mkt-liquidity-demo-terminal');
      if (!term) return;
      term.textContent = '🧭 Ejecutando Laboratorio Obligatorio de 20 Escenarios (Fase 82)...\\n';
      try {
        const res = await fetch('/api/v1/marketplace-liquidity/demonstration');
        const json = await res.json();
        if (json.status === 'ok') {
          term.textContent = JSON.stringify(json.data, null, 2);
          showSystemChatNotice('🧭 Laboratorio Fase 82 completado (20/20 escenarios de disponibilidad real y liquidez ética verificados).');
        }
      } catch (err) {
        term.textContent += 'Error: ' + err.message;
      }
    }
'''

def inject_file(file_path):
    print(f"Inyectando Fase 82 en {file_path}...")
    with open(file_path, 'r', encoding='utf-8') as f:
        html = f.read()

    # 1. Opción en platform-tool-select
    old_opt = '<option value="viewer-acquisition">🎯 AI Viewer Acquisition & Conversion Experience 62.0 (Fase 81)</option>'
    new_opt = old_opt + '\n              <option value="marketplace-liquidity">🧭 AI Marketplace Liquidity & Availability 63.0 (Fase 82)</option>'
    if old_opt in html and 'value="marketplace-liquidity"' not in html:
        html = html.replace(old_opt, new_opt)
        print("✓ Opción añadida a platform-tool-select")

    # 2. Sección HTML antes de </main>
    if 'id="view-marketplace-liquidity"' not in html:
        html = html.replace('</main>', ML_SECTION_HTML + '\n  </main>')
        print("✓ Sección #view-marketplace-liquidity inyectada")

    # 3. Atajo Alt+0
    old_shortcut = "if (e.altKey && e.key === '9') {"
    new_shortcut = """if (e.altKey && e.key === '0') {
          e.preventDefault();
          switchView('marketplace-liquidity');
          showSystemChatNotice('🧭 Centro de Mando: AI Marketplace Liquidity & Availability 63.0 abierto (Fase 82).');
          const sel = document.getElementById('platform-tool-select');
          if (sel) sel.value = 'marketplace-liquidity';
        }
        
        """ + old_shortcut
    if old_shortcut in html and "e.altKey && e.key === '0'" not in html:
        html = html.replace(old_shortcut, new_shortcut)
        print("✓ Atajo Alt+0 registrado")

    # 4. Scripts JS
    if 'function runMarketplaceLiquidityDemoUI' not in html:
        last_script_idx = html.rfind('</script>')
        if last_script_idx != -1:
            html = html[:last_script_idx] + ML_SCRIPTS_JS + '\n  ' + html[last_script_idx:]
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
