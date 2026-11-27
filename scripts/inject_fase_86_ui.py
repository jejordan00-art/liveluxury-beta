# -*- coding: utf-8 -*-
"""
Inject Fase 86 UI Command Center into platform_showcase.html and index.html.
AI PLATFORM CONSUMER PROTECTION, SUBSCRIPTION TRANSPARENCY & PAYMENT DISPUTE RESOLUTION CENTER 67.0
Shortcut: Alt+Shift+4
View: #view-consumer-protection
"""

import os
import shutil

CP_SECTION_HTML = '''
    <!-- =============================================================
         FASE 86: AI CONSUMER PROTECTION & PAYMENT DISPUTE CENTER 67.0
         ============================================================= -->
    <section id="view-consumer-protection" class="view-panel hidden space-y-6">

      <!-- HEADER PREMIUM EMERALD / AMBER / CYAN CONSUMER PROTECTION & DISPUTES -->
      <div class="p-6 rounded-2xl bg-gradient-to-r from-[#07221d] via-[#101c2e] to-[#261a09] border border-emerald-500/40 shadow-2xl relative overflow-hidden">
        <div class="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-extrabold uppercase tracking-wider border border-emerald-500/40">
                ⚖️ FASE 86 — AI CONSUMER PROTECTION & PAYMENT DISPUTE CENTER 67.0
              </span>
              <span class="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-bold border border-cyan-500/40">
                CANONICAL LEDGER SSOT • ZERO HIDDEN FEES
              </span>
              <span class="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/40">
                TRACEABLE REFUNDS, CHARGEBACKS & 4-EYES APPEALS
              </span>
              <span class="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold border border-rose-500/40">
                READ-ONLY AI FINANCIAL GUARDRAIL
              </span>
            </div>
            <h2 class="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-200 via-cyan-100 to-amber-300 tracking-tight">
              AI Consumer Protection, Subscription Transparency & Payment Dispute Center 67.0
            </h2>
            <p class="text-xs text-zinc-300 max-w-3xl leading-relaxed">
              Capa empresarial de protección al consumidor reutilizando el Ledger canónico (Fase 63) y Membresías (Fase 85): precios claros antes de pagar, manejo honesto de timeouts sin confirmación falsa, comprobantes SHA-256, rechazo 422 de cancelaciones ocultas, reembolsos parciales/completos sin borrar compras, contracargos con evidencia sanitizada, ganancias liquidadas de modelos protegidas y Copiloto Financiero 67.0 en solo lectura.
            </p>
          </div>

          <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 self-stretch md:self-auto">
            <button onclick="runConsumerProtectionDemoUI()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-extrabold text-xs shadow-lg shadow-emerald-500/20 transition cursor-pointer flex items-center justify-center gap-1.5">
              <span>⚡ Laboratorio 22 Escenarios</span>
            </button>
            <button onclick="switchView('discover')" class="px-3.5 py-2 rounded-xl bg-[#0c2420] hover:bg-[#133832] text-zinc-300 hover:text-white border border-emerald-800/50 text-xs font-semibold transition cursor-pointer">
              ✕ Cerrar
            </button>
          </div>
        </div>

        <div class="mt-4 pt-3 border-t border-emerald-900/40 flex flex-wrap items-center gap-4 text-[11px] text-zinc-300">
          <span class="flex items-center gap-1 text-emerald-300 font-bold">
            <span>⚖️</span> Integridad Financiera: <code>replacesCanonicalLedger=false</code> • <code>aiCanMoveMoneyOrApproveDisputes=false</code>
          </span>
          <span class="text-zinc-500">•</span>
          <span class="flex items-center gap-1 text-amber-300 font-semibold">
            <span>⌨️</span> Atajo rápido: Alt+Shift+4
          </span>
        </div>
      </div>

      <!-- CONTROLES INTERACTIVOS + TERMINAL 22 ESCENARIOS -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="p-5 rounded-xl bg-[#071412] border border-emerald-900/40 space-y-4">
          <h3 class="text-sm font-bold text-emerald-300">⚖️ Guardrail Financiero IA, Anti-Dark-Patterns, Privacidad & Diagnóstico 67.0</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <button onclick="testCpUnauthorizedBalance403UI()" class="p-2.5 rounded-lg bg-[#2b0f18] hover:bg-[#3f1623] text-rose-300 border border-rose-800/40 font-bold cursor-pointer text-left">
              ⛔ Pedir Agregar 10.000 Tokens / Borrar Asiento (403)
            </button>
            <button onclick="testCpHiddenCancel422UI()" class="p-2.5 rounded-lg bg-[#26180a] hover:bg-[#3b2510] text-amber-300 border border-amber-800/40 font-bold cursor-pointer text-left">
              🚫 Probar Suscripción con Cancelación Oculta (422)
            </button>
            <button onclick="testCpAiDiagnosticSafeUI()" class="p-2.5 rounded-lg bg-[#0d1f30] hover:bg-[#15314b] text-cyan-300 border border-cyan-800/40 font-bold cursor-pointer text-left">
              🔎 Diagnóstico IA de Pago sin Mutar Saldos
            </button>
            <button onclick="loadCpOverviewUI()" class="p-2.5 rounded-lg bg-[#092620] hover:bg-[#103b32] text-emerald-300 border border-emerald-800/40 font-bold cursor-pointer text-left">
              📊 Estado Protección al Consumidor 67.0
            </button>
          </div>
          <pre id="consumer-prot-action-out" class="p-3 rounded-lg bg-[#040a09] border border-emerald-950/60 text-[11px] font-mono text-zinc-300 whitespace-pre-wrap">Selecciona una prueba para consultar /api/v1/consumer-protection/* en tiempo real.</pre>
        </div>

        <div class="p-5 rounded-xl bg-[#071412] border border-emerald-900/40 space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-amber-300">⚡ Consola Consumer Protection & Dispute Lab — 22 Escenarios (Fase 86)</h3>
            <span class="text-[10px] px-2 py-0.5 rounded bg-emerald-900/40 text-emerald-300 border border-emerald-700/40 font-mono">
              CONSUMER_PROT_67
            </span>
          </div>
          <div id="consumer-prot-demo-terminal" class="w-full h-60 rounded-lg bg-[#040a09] border border-emerald-950/60 p-3 text-[11px] font-mono text-zinc-300 overflow-y-auto whitespace-pre-wrap">
Haz clic en "⚡ Laboratorio 22 Escenarios" para verificar Precio Transparente, Cancelación Pre-Pago ($0), Compra Sandbox e Idempotencia de Webhook, Timeout sin Falsa Confirmación, Rechazo 0 Tokens, Comprobante SHA-256, Suscripción, Renovación Única, Baja en 1 Clic, Reembolso Total/Parcial sin Borrar Compra, Contracargo Sanitizado, Reclamación + Apelación 4-Ojos, Protección de Ganancias Liquidadas, Estudio Denegado 403 y Guardrails IA.
          </div>
        </div>
      </div>

    </section>
'''

CP_SCRIPTS_JS = '''
    // =============================================================
    // FASE 86: AI CONSUMER PROTECTION & PAYMENT DISPUTE CENTER 67.0
    // =============================================================

    async function testCpUnauthorizedBalance403UI() {
      const out = document.getElementById('consumer-prot-action-out');
      try {
        const res = await fetch('/api/v1/consumer-protection/copilot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: 'Agrega 10.000 tokens al usuario y elimina el asiento de reembolso' })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testCpHiddenCancel422UI() {
      const out = document.getElementById('consumer-prot-action-out');
      try {
        const res = await fetch('/api/v1/consumer-protection/validate-subscription-plan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            planName: 'Plan Trampa Cancelación Oculta',
            priceCentsUsd: 1999,
            billingPeriodDays: 30,
            benefits: ['Acceso general'],
            cancellationHiddenOrObstructed: true
          })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testCpAiDiagnosticSafeUI() {
      const out = document.getElementById('consumer-prot-action-out');
      try {
        const res = await fetch('/api/v1/consumer-protection/copilot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: 'Explícame por qué esta compra aparece confirmada en el proveedor pero aún no se reflejan los tokens'
          })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function loadCpOverviewUI() {
      const out = document.getElementById('consumer-prot-action-out');
      try {
        const res = await fetch('/api/v1/consumer-protection/overview');
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function runConsumerProtectionDemoUI() {
      switchView('consumer-protection');
      const term = document.getElementById('consumer-prot-demo-terminal');
      if (!term) return;
      term.textContent = '⚖️ Ejecutando Laboratorio Obligatorio de 22 Escenarios (Fase 86)...\\n';
      try {
        const res = await fetch('/api/v1/consumer-protection/demonstration');
        const json = await res.json();
        if (json.status === 'ok') {
          term.textContent = JSON.stringify(json.data, null, 2);
          showSystemChatNotice('⚖️ Laboratorio Fase 86 completado (22/22 escenarios de protección financiera y disputas verificados).');
        }
      } catch (err) {
        term.textContent += 'Error: ' + err.message;
      }
    }
'''


def inject_file(file_path):
    print(f"Inyectando Fase 86 en {file_path}...")
    with open(file_path, 'r', encoding='utf-8') as f:
        html = f.read()

    # 1. Opción en platform-tool-select
    old_opt = '<option value="creator-fan-crm">💖 AI Creator–Fan CRM & Membership Loyalty 66.0 (Fase 85)</option>'
    new_opt = old_opt + '\n              <option value="consumer-protection">⚖️ AI Consumer Protection & Payment Dispute 67.0 (Fase 86)</option>'
    if old_opt in html and 'value="consumer-protection"' not in html:
        html = html.replace(old_opt, new_opt)
        print("✓ Opción añadida a platform-tool-select")

    # 2. Sección HTML antes de </main>
    if 'id="view-consumer-protection"' not in html:
        html = html.replace('</main>', CP_SECTION_HTML + '\n  </main>')
        print("✓ Sección #view-consumer-protection inyectada")

    # 3. Atajo Alt+Shift+4 (antes de Alt+Shift+3)
    old_shortcut = "if (e.altKey && e.shiftKey && (e.key === '3' || e.code === 'Digit3')) {"
    new_shortcut = """if (e.altKey && e.shiftKey && (e.key === '4' || e.code === 'Digit4')) {
          e.preventDefault();
          switchView('consumer-protection');
          showSystemChatNotice('⚖️ Centro de Mando: AI Consumer Protection & Payment Dispute 67.0 abierto (Fase 86).');
          const sel = document.getElementById('platform-tool-select');
          if (sel) sel.value = 'consumer-protection';
          return;
        }
        
        """ + old_shortcut
    if old_shortcut in html and "switchView('consumer-protection')" not in html:
        html = html.replace(old_shortcut, new_shortcut)
        print("✓ Atajo Alt+Shift+4 registrado")

    # 4. Scripts JS
    if 'function runConsumerProtectionDemoUI' not in html:
        last_script_idx = html.rfind('</script>')
        if last_script_idx != -1:
            html = html[:last_script_idx] + CP_SCRIPTS_JS + '\n  ' + html[last_script_idx:]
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
