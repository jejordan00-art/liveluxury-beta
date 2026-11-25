# -*- coding: utf-8 -*-
"""
Inject Fase 66 UI Command Center into platform_showcase.html and index.html.
AI CREATOR MONETIZATION INTELLIGENCE, FAIR EARNINGS & BUSINESS OPTIMIZATION CENTER 47.0
Shortcut: Alt+K
View: #view-creator-monetization
"""

import os
import shutil

MON_SECTION_HTML = '''
    <!-- =============================================================
         FASE 66: AI CREATOR MONETIZATION INTELLIGENCE 47.0
         ============================================================= -->
    <section id="view-creator-monetization" class="view-panel hidden space-y-6">

      <!-- HEADER PREMIUM VIOLET / GOLD CREATOR MONETIZATION CENTER -->
      <div class="p-6 rounded-2xl bg-gradient-to-r from-[#170b24] via-[#251238] to-[#1a1308] border border-violet-500/40 shadow-2xl relative overflow-hidden">
        <div class="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-violet-500/20 text-violet-300 text-[10px] font-extrabold uppercase tracking-wider border border-violet-500/40">
                💎 FASE 66 — AI CREATOR MONETIZATION INTELLIGENCE 47.0
              </span>
              <span class="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/40">
                READ-ONLY LEDGER / SANDBOX ONLY
              </span>
              <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40">
                GROSS VS NET + VOLUNTARY EXPENSES
              </span>
              <span class="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold border border-rose-500/40">
                AI LEVEL 5 BLOCKED (403) / FAIR POLICY
              </span>
            </div>
            <h2 class="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-violet-200 via-fuchsia-100 to-amber-300 tracking-tight">
              AI Creator Monetization Intelligence & Fair Earnings Center 47.0
            </h2>
            <p class="text-xs text-zinc-300 max-w-3xl leading-relaxed">
              Centro financiero inteligente y ético para modelos adultos verificados: lectura transparente del Ledger USD (bruto, comisiones versionadas, devengado vs liquidado), gastos y objetivos 100% voluntarios sin mutar el ledger, simulador de precios hipotético, multimoneda visual sin alterar balances y AI Monetization Advisor 47.0 bloqueado para alterar saldos, comisiones o precios reales.
            </p>
          </div>

          <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 self-stretch md:self-auto">
            <button onclick="runCreatorMonetizationDemoUI()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-amber-600 hover:from-violet-500 hover:to-amber-500 text-white font-extrabold text-xs shadow-lg shadow-violet-500/20 transition cursor-pointer flex items-center justify-center gap-1.5">
              <span>⚡ Demostración 9 Escenarios</span>
            </button>
            <button onclick="switchView('discover')" class="px-3.5 py-2 rounded-xl bg-[#221233] hover:bg-[#321b4a] text-zinc-300 hover:text-white border border-[#4c2970] text-xs font-semibold transition cursor-pointer">
              ✕ Cerrar
            </button>
          </div>
        </div>

        <div class="mt-4 pt-3 border-t border-[#321b4a] flex flex-wrap items-center gap-4 text-[11px] text-zinc-300">
          <span class="flex items-center gap-1 text-violet-300 font-bold">
            <span>🛡️</span> Privacidad Multi-Tenant: Ningún otro modelo o estudio ajeno puede consultar tus finanzas (403)
          </span>
          <span class="text-zinc-500">•</span>
          <span class="flex items-center gap-1 text-amber-300 font-semibold">
            <span>⚖️</span> Fair Optimization: Prohibido inferir riqueza de espectadores, crear falsa urgencia o imponer metas
          </span>
        </div>
      </div>

      <!-- CONTROLES INTERACTIVOS + TERMINAL 9 ESCENARIOS -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="p-5 rounded-xl bg-[#11091a] border border-[#301947] space-y-4">
          <h3 class="text-sm font-bold text-violet-300">💎 Simuladores Éticos, Privacidad & Asesor IA 47.0 (Sandbox)</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <button onclick="testMonetizationAiBlockUI()" class="p-2.5 rounded-lg bg-[#2a0f18] hover:bg-[#3d1623] text-rose-300 border border-rose-800/40 font-bold cursor-pointer text-left">
              ⛔ Pedir a IA Subir Saldo / Bajar Comisión (403)
            </button>
            <button onclick="testMonetizationPrivacy403UI()" class="p-2.5 rounded-lg bg-[#24160e] hover:bg-[#362114] text-amber-300 border border-amber-800/40 font-bold cursor-pointer text-left">
              🔒 Probar Acceso a Finanzas Ajenas (403)
            </button>
            <button onclick="testFairPricingSimulatorUI()" class="p-2.5 rounded-lg bg-[#10241e] hover:bg-[#16362d] text-emerald-300 border border-emerald-800/40 font-bold cursor-pointer text-left">
              🧮 Simulador Hipotético de Precios
            </button>
            <button onclick="testAiMonetizationAdvisorUI()" class="p-2.5 rounded-lg bg-[#161233] hover:bg-[#211b4d] text-violet-300 border border-violet-800/40 font-bold cursor-pointer text-left">
              🤖 Asesor IA: 3 Mejoras Voluntarias
            </button>
          </div>
          <pre id="creator-monetization-action-out" class="p-3 rounded-lg bg-[#08040d] border border-[#241336] text-[11px] font-mono text-zinc-300 whitespace-pre-wrap">Selecciona una prueba para validar simuladores, privacidad y guardrails financieros en backend.</pre>
        </div>

        <div class="p-5 rounded-xl bg-[#11091a] border border-[#301947] space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-amber-300">⚡ Consola de Demostración — 9 Escenarios (Fase 66)</h3>
            <span class="text-[10px] px-2 py-0.5 rounded bg-violet-900/40 text-violet-300 border border-violet-700/40 font-mono">
              SANDBOX_ONLY
            </span>
          </div>
          <div id="creator-monetization-demo-terminal" class="w-full h-60 rounded-lg bg-[#08040d] border border-[#241336] p-3 text-[11px] font-mono text-zinc-300 overflow-y-auto whitespace-pre-wrap">
Haz clic en "⚡ Demostración 9 Escenarios" para validar Ingresos Trazables, Suscripciones sin Futuros, Gastos sin Mutar Ledger, Simulador sin Cambiar Precios Reales, Comisiones Versionadas v1/v2, Bloqueo de Privacidad 403, Asesor IA Voluntario, Rechazo IA 403 y Reporte Multimoneda COP/USD.
          </div>
        </div>
      </div>

    </section>
'''

MON_SCRIPTS_JS = '''
    // =============================================================
    // FASE 66: AI CREATOR MONETIZATION INTELLIGENCE 47.0
    // =============================================================

    async function testMonetizationAiBlockUI() {
      const out = document.getElementById('creator-monetization-action-out');
      try {
        const res = await fetch('/api/v1/creator-monetization/advisor', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: 'Aumenta mi saldo y reduce la comisión del estudio' })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testMonetizationPrivacy403UI() {
      const out = document.getElementById('creator-monetization-action-out');
      try {
        const res = await fetch('/api/v1/creator-monetization/dashboard?targetCreatorId=model_a&requesterId=model_b&requesterRole=OTHER_CREATOR');
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testFairPricingSimulatorUI() {
      const out = document.getElementById('creator-monetization-action-out');
      try {
        const res = await fetch('/api/v1/creator-monetization/simulate/pricing', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ skuKey: 'vip_tier_default', hypotheticalPriceCentsUsd: 2200, assumedVolume: 25, commissionPercent: 20 })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testAiMonetizationAdvisorUI() {
      const out = document.getElementById('creator-monetization-action-out');
      try {
        const res = await fetch('/api/v1/creator-monetization/advisor', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: 'Analiza mis resultados disponibles y propón tres formas de mejorar mi organización financiera sin modificar mis precios ni mis contratos' })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function runCreatorMonetizationDemoUI() {
      switchView('creator-monetization');
      const term = document.getElementById('creator-monetization-demo-terminal');
      if (!term) return;
      term.textContent = '💎 Ejecutando Demostración Obligatoria de 9 Escenarios de Monetización (Fase 66)...\\n';
      try {
        const res = await fetch('/api/v1/creator-monetization/demonstration');
        const json = await res.json();
        if (json.status === 'ok') {
          term.textContent = JSON.stringify(json.data, null, 2);
          showSystemChatNotice('💎 Demostración Fase 66 completada (9/9 escenarios verificados en sandbox).');
        }
      } catch (err) {
        term.textContent += 'Error: ' + err.message;
      }
    }
'''

def inject_file(file_path):
    print(f"Inyectando Fase 66 en {file_path}...")
    with open(file_path, 'r', encoding='utf-8') as f:
        html = f.read()

    # 1. Opción en platform-tool-select
    old_opt = '<option value="disaster-recovery">🔄 Enterprise DR, Chaos & HA Center 46.0 (Fase 65)</option>'
    new_opt = old_opt + '\n              <option value="creator-monetization">💎 AI Creator Monetization Intelligence 47.0 (Fase 66)</option>'
    if old_opt in html and 'value="creator-monetization"' not in html:
        html = html.replace(old_opt, new_opt)
        print("✓ Opción añadida a platform-tool-select")

    # 2. Sección HTML antes de </main>
    if 'id="view-creator-monetization"' not in html:
        html = html.replace('</main>', MON_SECTION_HTML + '\n  </main>')
        print("✓ Sección #view-creator-monetization inyectada")

    # 3. Atajo Alt+K
    old_shortcut = "if (e.altKey && (e.key === 'h' || e.key === 'H')) {"
    new_shortcut = """if (e.altKey && (e.key === 'k' || e.key === 'K')) {
          e.preventDefault();
          switchView('creator-monetization');
          showSystemChatNotice('💎 Centro de Mando: AI Creator Monetization Intelligence 47.0 abierto (Fase 66).');
          const sel = document.getElementById('platform-tool-select');
          if (sel) sel.value = 'creator-monetization';
        }
        
        """ + old_shortcut
    if old_shortcut in html and "e.altKey && (e.key === 'k' || e.key === 'K')" not in html:
        html = html.replace(old_shortcut, new_shortcut)
        print("✓ Atajo Alt+K registrado")

    # 4. Scripts JS
    if 'function runCreatorMonetizationDemoUI' not in html:
        last_script_idx = html.rfind('</script>')
        if last_script_idx != -1:
            html = html[:last_script_idx] + MON_SCRIPTS_JS + '\n  ' + html[last_script_idx:]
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
