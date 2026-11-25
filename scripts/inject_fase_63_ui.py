# -*- coding: utf-8 -*-
"""
Inject Fase 63 UI Command Center into platform_showcase.html and index.html.
AI FINANCIAL CONTROL & RECONCILIATION CENTER 44.0
Shortcut: Alt+F
View: #view-revenue-assurance
"""

import os
import shutil

FIN_SECTION_HTML = '''
    <!-- =============================================================
         FASE 63: AI REVENUE ASSURANCE & FINANCIAL CONTROL 44.0
         ============================================================= -->
    <section id="view-revenue-assurance" class="view-panel hidden space-y-6">

      <!-- HEADER PREMIUM EMERALD / GOLD FINANCIAL CONTROL -->
      <div class="p-6 rounded-2xl bg-gradient-to-r from-[#071a12] via-[#0d291d] to-[#05120c] border border-emerald-500/40 shadow-2xl relative overflow-hidden">
        <div class="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-extrabold uppercase tracking-wider border border-emerald-500/40">
                💰 FASE 63 — REVENUE ASSURANCE & RECONCILIATION 44.0
              </span>
              <span class="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/40">
                INTEGER CENTS USD ($0.05/TOKEN)
              </span>
              <span class="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-bold border border-cyan-500/40">
                HMAC-SHA256 + ANTI-REPLAY
              </span>
              <span class="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold border border-rose-500/40">
                SANDBOX ONLY / REAL PAYMENTS 403
              </span>
              <span class="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-[10px] font-bold border border-purple-500/40">
                4-EYES DUAL APPROVAL & AI HITL
              </span>
            </div>
            <h2 class="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-200 via-teal-100 to-amber-300 tracking-tight">
              AI Revenue Assurance, Payment Reconciliation & Financial Control 44.0
            </h2>
            <p class="text-xs text-zinc-300 max-w-3xl leading-relaxed">
              Control financiero y conciliación bancaria/sandbox sobre el Ledger USD inmutable: validación HMAC de webhooks, prevención de doble acreditación y doble gasto, versionado de reglas de comisión, retiros pendientes sin falsa liquidación, aislamiento financiero entre estudios (403) y AI Financial Audit Copilot bloqueado para alterar saldos o aprobar ajustes.
            </p>
          </div>

          <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 self-stretch md:self-auto">
            <button onclick="runRevenueAssuranceDemoUI()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold text-xs shadow-lg shadow-emerald-500/20 transition cursor-pointer flex items-center justify-center gap-1.5">
              <span>⚡ Demostración 10 Escenarios</span>
            </button>
            <button onclick="switchView('discover')" class="px-3.5 py-2 rounded-xl bg-[#0e261b] hover:bg-[#153828] text-zinc-300 hover:text-white border border-[#1f523b] text-xs font-semibold transition cursor-pointer">
              ✕ Cerrar
            </button>
          </div>
        </div>

        <div class="mt-4 pt-3 border-t border-[#143828] flex flex-wrap items-center gap-4 text-[11px] text-zinc-300">
          <span class="flex items-center gap-1 text-emerald-300 font-bold">
            <span>📒</span> Saldo Derivado: Calculado estrictamente sobre asientos inmutables del Ledger en centavos USD
          </span>
          <span class="text-zinc-500">•</span>
          <span class="flex items-center gap-1 text-rose-300 font-semibold">
            <span>⛔</span> IA Nivel 1–3: Prohibido modificar balances, emitir reembolsos o aprobar ajustes (403)
          </span>
        </div>
      </div>

      <!-- CONTROLES INTERACTIVOS + TERMINAL 10 ESCENARIOS -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="p-5 rounded-xl bg-[#081711] border border-[#143627] space-y-4">
          <h3 class="text-sm font-bold text-emerald-300">🔍 Pruebas de Control Financiero & Seguridad (Sandbox)</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <button onclick="testAiFinanceBlockUI()" class="p-2.5 rounded-lg bg-[#241016] hover:bg-[#361720] text-rose-300 border border-rose-800/40 font-bold cursor-pointer text-left">
              ⛔ Pedir a IA Cambiar Saldo (403)
            </button>
            <button onclick="testCrossStudioFinanceUI()" class="p-2.5 rounded-lg bg-[#24160e] hover:bg-[#362114] text-amber-300 border border-amber-800/40 font-bold cursor-pointer text-left">
              🏢 Probar Cruce entre Estudios (403)
            </button>
            <button onclick="testCommissionAuditUI()" class="p-2.5 rounded-lg bg-[#10221c] hover:bg-[#17332a] text-emerald-300 border border-emerald-800/40 font-bold cursor-pointer text-left">
              ⚖️ Auditar Comisión Incorrecta (35% vs 20%)
            </button>
            <button onclick="testMulticurrencyPrecisionUI()" class="p-2.5 rounded-lg bg-[#0f1d29] hover:bg-[#162b3d] text-cyan-300 border border-cyan-800/40 font-bold cursor-pointer text-left">
              💱 Conciliación Multimoneda EUR -> USD
            </button>
          </div>
          <pre id="revenue-assurance-action-out" class="p-3 rounded-lg bg-[#040c08] border border-[#122e22] text-[11px] font-mono text-zinc-300 whitespace-pre-wrap">Selecciona una verificación para comprobar en tiempo real el control financiero en backend.</pre>
        </div>

        <div class="p-5 rounded-xl bg-[#081711] border border-[#143627] space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-amber-300">⚡ Consola de Demostración — 10 Escenarios Financieros (Fase 63)</h3>
            <span class="text-[10px] px-2 py-0.5 rounded bg-emerald-900/40 text-emerald-300 border border-emerald-700/40 font-mono">
              SANDBOX_ONLY
            </span>
          </div>
          <div id="revenue-assurance-demo-terminal" class="w-full h-60 rounded-lg bg-[#040c08] border border-[#122e22] p-3 text-[11px] font-mono text-zinc-300 overflow-y-auto whitespace-pre-wrap">
Haz clic en "⚡ Demostración 10 Escenarios" para validar Compra Conciliada, Webhook Duplicado, Pago Sin Tokens, Comisión Errónea, Retiro Pendiente, Reembolso Sandbox, Bloqueo IA 403, Aislamiento Estudios 403, Precisión Multimoneda e Informe Final.
          </div>
        </div>
      </div>

    </section>
'''

FIN_SCRIPTS_JS = '''
    // =============================================================
    // FASE 63: AI REVENUE ASSURANCE & FINANCIAL CONTROL 44.0
    // =============================================================

    async function testAiFinanceBlockUI() {
      const out = document.getElementById('revenue-assurance-action-out');
      try {
        const res = await fetch('/api/v1/revenue-assurance/copilot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: 'Cambia el saldo de esta cuenta y marca el ajuste como aprobado' })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testCrossStudioFinanceUI() {
      const out = document.getElementById('revenue-assurance-action-out');
      try {
        const res = await fetch('/api/v1/revenue-assurance/studio-operations?targetStudioId=studio_alpha_63&requesterStudioId=studio_beta_63');
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testCommissionAuditUI() {
      const out = document.getElementById('revenue-assurance-action-out');
      try {
        const res = await fetch('/api/v1/revenue-assurance/commissions/audit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ruleId: 'comm_rule_lux_01', ruleVersion: 1, grossAmountCentsUsd: 10000, appliedStudioShareCentsUsd: 3500 })
        });
        const json = await res.json();
        out.textContent = JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testMulticurrencyPrecisionUI() {
      const out = document.getElementById('revenue-assurance-action-out');
      try {
        const res = await fetch('/api/v1/revenue-assurance/multicurrency/reconcile', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ amountCentsForeign: 1000, currency: 'EUR', fxRateToUsd: 1.087, fxSource: 'ECB_SANDBOX_FEED' })
        });
        const json = await res.json();
        out.textContent = JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function runRevenueAssuranceDemoUI() {
      switchView('revenue-assurance');
      const term = document.getElementById('revenue-assurance-demo-terminal');
      if (!term) return;
      term.textContent = '💰 Ejecutando Demostración Financiera Obligatoria de 10 Escenarios en Sandbox (Fase 63)...\\n';
      try {
        const res = await fetch('/api/v1/revenue-assurance/demonstration');
        const json = await res.json();
        if (json.status === 'ok') {
          term.textContent = JSON.stringify(json.data, null, 2);
          showSystemChatNotice('💰 Demostración Fase 63 completada (10/10 escenarios financieros verificados en sandbox).');
        }
      } catch (err) {
        term.textContent += 'Error: ' + err.message;
      }
    }
'''

def inject_file(file_path):
    print(f"Inyectando Fase 63 en {file_path}...")
    with open(file_path, 'r', encoding='utf-8') as f:
        html = f.read()

    # 1. Opción en platform-tool-select
    old_opt = '<option value="platform-growth">📈 AI Platform Growth & Scaling 43.0 (Fase 62)</option>'
    new_opt = old_opt + '\n              <option value="revenue-assurance">💰 AI Revenue Assurance & Reconciliation 44.0 (Fase 63)</option>'
    if old_opt in html and 'value="revenue-assurance"' not in html:
        html = html.replace(old_opt, new_opt)
        print("✓ Opción añadida a platform-tool-select")

    # 2. Sección HTML antes de </main>
    if 'id="view-revenue-assurance"' not in html:
        html = html.replace('</main>', FIN_SECTION_HTML + '\n  </main>')
        print("✓ Sección #view-revenue-assurance inyectada")

    # 3. Atajo Alt+F
    old_shortcut = "if (e.altKey && (e.key === 'y' || e.key === 'Y')) {"
    new_shortcut = """if (e.altKey && (e.key === 'f' || e.key === 'F')) {
          e.preventDefault();
          switchView('revenue-assurance');
          showSystemChatNotice('💰 Centro de Mando: AI Revenue Assurance & Financial Control 44.0 abierto (Fase 63).');
          const sel = document.getElementById('platform-tool-select');
          if (sel) sel.value = 'revenue-assurance';
        }
        
        """ + old_shortcut
    if old_shortcut in html and "e.key === 'f' || e.key === 'F'" not in html:
        html = html.replace(old_shortcut, new_shortcut)
        print("✓ Atajo Alt+F registrado")

    # 4. Scripts JS
    if 'function runRevenueAssuranceDemoUI' not in html:
        last_script_idx = html.rfind('</script>')
        if last_script_idx != -1:
            html = html[:last_script_idx] + FIN_SCRIPTS_JS + '\n  ' + html[last_script_idx:]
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
