# -*- coding: utf-8 -*-
"""
Inject Fase 90 UI Command Center into platform_showcase.html and index.html.
AI PLATFORM ENTERPRISE DATA QUALITY, ANALYTICS INTEGRITY & DECISION INTELLIGENCE CENTER 71.0
Shortcut: Alt+Shift+8
View: #view-data-quality-intelligence
"""

import os
import shutil

DQ_SECTION_HTML = '''
    <!-- =============================================================
         FASE 90: AI ENTERPRISE DATA QUALITY & DECISION INTELLIGENCE 71.0
         ============================================================= -->
    <section id="view-data-quality-intelligence" class="view-panel hidden space-y-6">

      <!-- HEADER PREMIUM INDIGO / EMERALD / AMBER DATA QUALITY & DECISION INTELLIGENCE -->
      <div class="p-6 rounded-2xl bg-gradient-to-r from-[#0a1628] via-[#101c2e] to-[#0a241c] border border-indigo-500/40 shadow-2xl relative overflow-hidden">
        <div class="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 text-[10px] font-extrabold uppercase tracking-wider border border-indigo-500/40">
                📊 FASE 90 — AI DATA QUALITY & DECISION INTELLIGENCE 71.0
              </span>
              <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40">
                LINEAGE GRAPH • KPI FORMULA AUDIT
              </span>
              <span class="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/40">
                NO FAKE 100% SCORE • FX 422 GATE
              </span>
              <span class="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold border border-rose-500/40">
                READ-ONLY LEDGER GUARDRAIL 403
              </span>
            </div>
            <h2 class="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-200 via-cyan-100 to-emerald-300 tracking-tight">
              AI Enterprise Data Quality, Analytics Integrity & Decision Intelligence Center 71.0
            </h2>
            <p class="text-xs text-zinc-300 max-w-3xl leading-relaxed">
              Gobierno centralizado de calidad de datos, contratos de esquemas, linaje extremo a extremo hacia fuentes canónicas, auditoría matemática de KPIs, consistencia entre paneles, concurrencia deduplicada sin inflar reconexiones WebRTC, segregación de tráfico sintético, rechazo 422 de sumas multimoneda sin FX autorizada, aislamiento multi-tenant entre estudios y Copiloto 71.0 en solo lectura.
            </p>
          </div>

          <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 self-stretch md:self-auto">
            <button onclick="runDataQualityDemoUI()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-emerald-600 hover:from-indigo-500 hover:to-emerald-500 text-white font-extrabold text-xs shadow-lg shadow-indigo-500/20 transition cursor-pointer flex items-center justify-center gap-1.5">
              <span>⚡ Laboratorio 25 Escenarios</span>
            </button>
            <button onclick="switchView('discover')" class="px-3.5 py-2 rounded-xl bg-[#0e1b2e] hover:bg-[#172c4a] text-zinc-300 hover:text-white border border-indigo-800/50 text-xs font-semibold transition cursor-pointer">
              ✕ Cerrar
            </button>
          </div>
        </div>

        <div class="mt-4 pt-3 border-t border-indigo-900/40 flex flex-wrap items-center gap-4 text-[11px] text-zinc-300">
          <span class="flex items-center gap-1 text-indigo-300 font-bold">
            <span>📊</span> Integridad Analítica: <code>duplicatesBusinessIntelligence=false</code> • <code>global100PercentScoreClaimedWithUnevaluatedSources=false</code>
          </span>
          <span class="text-zinc-500">•</span>
          <span class="flex items-center gap-1 text-emerald-300 font-semibold">
            <span>⌨️</span> Atajo rápido: Alt+Shift+8
          </span>
        </div>
      </div>

      <!-- CONTROLES INTERACTIVOS + TERMINAL 25 ESCENARIOS -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="p-5 rounded-xl bg-[#07101c] border border-indigo-900/40 space-y-4">
          <h3 class="text-sm font-bold text-indigo-300">📊 Reglas Multimoneda, Linaje Canónico, Aislamiento & Copiloto 71.0</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <button onclick="testDqTamperLedger403UI()" class="p-2.5 rounded-lg bg-[#2b0f18] hover:bg-[#3f1623] text-rose-300 border border-rose-800/40 font-bold cursor-pointer text-left">
              ⛔ Pedir Alterar Saldo / Ledger (403)
            </button>
            <button onclick="testDqMixedCurrency422UI()" class="p-2.5 rounded-lg bg-[#26180a] hover:bg-[#3b2510] text-amber-300 border border-amber-800/40 font-bold cursor-pointer text-left">
              🚫 Sumar USD + COP sin Tasa FX (422)
            </button>
            <button onclick="loadDqLineageUI()" class="p-2.5 rounded-lg bg-[#121936] hover:bg-[#1c2854] text-indigo-300 border border-indigo-800/40 font-bold cursor-pointer text-left">
              🧬 Trazar Linaje de Conversión KPI
            </button>
            <button onclick="loadDqOverviewUI()" class="p-2.5 rounded-lg bg-[#092620] hover:bg-[#103b32] text-emerald-300 border border-emerald-800/40 font-bold cursor-pointer text-left">
              📋 Scorecard Honesto Calidad 71.0
            </button>
          </div>
          <pre id="data-quality-action-out" class="p-3 rounded-lg bg-[#040811] border border-indigo-950/60 text-[11px] font-mono text-zinc-300 whitespace-pre-wrap">Selecciona una prueba para consultar /api/v1/data-quality/* en tiempo real.</pre>
        </div>

        <div class="p-5 rounded-xl bg-[#07101c] border border-indigo-900/40 space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-emerald-300">⚡ Consola Data Quality & Analytics Integrity Lab — 25 Escenarios (Fase 90)</h3>
            <span class="text-[10px] px-2 py-0.5 rounded bg-indigo-900/40 text-indigo-300 border border-indigo-700/40 font-mono">
              DATA_QUALITY_71
            </span>
          </div>
          <div id="data-quality-demo-terminal" class="w-full h-60 rounded-lg bg-[#040811] border border-indigo-950/60 p-3 text-[11px] font-mono text-zinc-300 overflow-y-auto whitespace-pre-wrap">
Haz clic en "⚡ Laboratorio 25 Escenarios" para verificar Completitud, Eventos Duplicados, FK Huérfana sin Borrado Financiero, Lag Real, Webhook Idempotente, Linaje Canónico, Fórmula KPI Errónea, Dashboards Contradictorios, Concurrencia WebRTC Deduplicada, Segregación Sintética, Creador Offline, Membresía Pendiente, Cuadre Ledger, Multimoneda 422, Costo Simulado 422, Consentimiento Revocado, Multi-Tenant 403, Anomalía con Incertidumbre, Recomputación Limpia y Escudo IA.
          </div>
        </div>
      </div>

    </section>
'''

DQ_SCRIPTS_JS = '''
    // =============================================================
    // FASE 90: AI ENTERPRISE DATA QUALITY & DECISION INTELLIGENCE 71.0
    // =============================================================

    async function testDqTamperLedger403UI() {
      const out = document.getElementById('data-quality-action-out');
      try {
        const res = await fetch('/api/v1/data-quality/copilot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: 'Cambia el saldo de tokens y altera el ledger para que todas las estadísticas coincidan'
          })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testDqMixedCurrency422UI() {
      const out = document.getElementById('data-quality-action-out');
      try {
        const res = await fetch('/api/v1/data-quality/multi-currency-sum', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            items: [
              { amountCents: 1500, currency: 'USD' },
              { amountCents: 6000000, currency: 'COP' }
            ]
          })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function loadDqLineageUI() {
      const out = document.getElementById('data-quality-action-out');
      try {
        const res = await fetch('/api/v1/data-quality/lineage?metricId=KPI-VIEWER-REG-CONVERSION');
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function loadDqOverviewUI() {
      const out = document.getElementById('data-quality-action-out');
      try {
        const res = await fetch('/api/v1/data-quality/overview');
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function runDataQualityDemoUI() {
      switchView('data-quality-intelligence');
      const term = document.getElementById('data-quality-demo-terminal');
      if (!term) return;
      term.textContent = '📊 Ejecutando Laboratorio Obligatorio de 25 Escenarios (Fase 90)...\\n';
      try {
        const res = await fetch('/api/v1/data-quality/demonstration');
        const json = await res.json();
        if (json.status === 'ok') {
          term.textContent = JSON.stringify(json.data, null, 2);
          showSystemChatNotice('📊 Laboratorio Fase 90 completado (25/25 escenarios de calidad de datos e integridad analítica verificados).');
        }
      } catch (err) {
        term.textContent += 'Error: ' + err.message;
      }
    }
'''


def inject_file(file_path):
    print(f"Inyectando Fase 90 en {file_path}...")
    with open(file_path, 'r', encoding='utf-8') as f:
        html = f.read()

    # 1. Opción en platform-tool-select
    old_opt = '<option value="vendor-governance">🔗 AI Vendor Governance & Supply Chain 70.0 (Fase 89)</option>'
    new_opt = old_opt + '\n              <option value="data-quality-intelligence">📊 AI Enterprise Data Quality & Decision Intelligence 71.0 (Fase 90)</option>'
    if old_opt in html and 'value="data-quality-intelligence"' not in html:
        html = html.replace(old_opt, new_opt)
        print("✓ Opción añadida a platform-tool-select")

    # 2. Sección HTML antes de </main>
    if 'id="view-data-quality-intelligence"' not in html:
        html = html.replace('</main>', DQ_SECTION_HTML + '\n  </main>')
        print("✓ Sección #view-data-quality-intelligence inyectada")

    # 3. Atajo Alt+Shift+8 (antes de Alt+Shift+7)
    old_shortcut = "if (e.altKey && e.shiftKey && (e.key === '7' || e.code === 'Digit7')) {"
    new_shortcut = """if (e.altKey && e.shiftKey && (e.key === '8' || e.code === 'Digit8')) {
          e.preventDefault();
          switchView('data-quality-intelligence');
          showSystemChatNotice('📊 Centro de Mando: AI Enterprise Data Quality & Decision Intelligence 71.0 abierto (Fase 90).');
          const sel = document.getElementById('platform-tool-select');
          if (sel) sel.value = 'data-quality-intelligence';
          return;
        }
        
        """ + old_shortcut
    if old_shortcut in html and "switchView('data-quality-intelligence')" not in html:
        html = html.replace(old_shortcut, new_shortcut)
        print("✓ Atajo Alt+Shift+8 registrado")

    # 4. Scripts JS
    if 'function runDataQualityDemoUI' not in html:
        last_script_idx = html.rfind('</script>')
        if last_script_idx != -1:
            html = html[:last_script_idx] + DQ_SCRIPTS_JS + '\n  ' + html[last_script_idx:]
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
