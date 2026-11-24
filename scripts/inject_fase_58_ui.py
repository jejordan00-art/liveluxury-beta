# -*- coding: utf-8 -*-
"""
Inject Fase 58 UI Command Center into platform_showcase.html and index.html.
GLOBAL EXPANSION & REGIONAL OPERATIONS COMMAND CENTER 39.0
Shortcut: Alt+E
View: #view-global-expansion
"""

import os
import shutil

EXPANSION_SECTION_HTML = '''
    <!-- =============================================================
         FASE 58: GLOBAL EXPANSION & REGIONAL COMPLIANCE CENTER 39.0
         ============================================================= -->
    <section id="view-global-expansion" class="view-panel hidden space-y-6">

      <!-- HEADER PREMIUM EMERALD / INDIGO GLOBAL -->
      <div class="p-6 rounded-2xl bg-gradient-to-r from-[#071521] via-[#0c2238] to-[#06111c] border border-sky-500/40 shadow-2xl relative overflow-hidden">
        <div class="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-sky-500/20 text-sky-300 text-[10px] font-extrabold uppercase tracking-wider border border-sky-500/40">
                🌍 FASE 58 — GLOBAL EXPANSION CENTER 39.0
              </span>
              <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40">
                SINGLE UNIFIED PLATFORM (SSOT)
              </span>
              <span class="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/40">
                USD BASE ($0.05/TOKEN)
              </span>
              <span class="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold border border-rose-500/40">
                REAL PAYMENTS HARD-LOCKED (403)
              </span>
              <span class="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-[10px] font-bold border border-purple-500/40">
                AI ADVISOR HITL
              </span>
            </div>
            <h2 class="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-sky-200 via-cyan-100 to-emerald-300 tracking-tight">
              Global Localization, Regional Compliance & International Expansion 39.0
            </h2>
            <p class="text-xs text-zinc-300 max-w-3xl leading-relaxed">
              Administración centralizada de países, subdivisiones, idiomas BCP 47, monedas de visualización, zonas horarias, proveedores compatibles con industria adulta, elegibilidad territorial en backend, matriz jurídica pendiente de validación y simulador de escenarios sin duplicar servicios centrales.
            </p>
          </div>

          <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 self-stretch md:self-auto">
            <button onclick="runGlobalExpansionDemoUI()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-sky-500 to-emerald-600 hover:from-sky-600 hover:to-emerald-700 text-white font-extrabold text-xs shadow-lg shadow-sky-500/20 transition cursor-pointer flex items-center justify-center gap-1.5">
              <span>⚡ Demostración 5 Flujos</span>
            </button>
            <button onclick="switchView('discover')" class="px-3.5 py-2 rounded-xl bg-[#0e1f2f] hover:bg-[#163047] text-zinc-300 hover:text-white border border-[#1d3f5e] text-xs font-semibold transition cursor-pointer">
              ✕ Cerrar
            </button>
          </div>
        </div>

        <div class="mt-4 pt-3 border-t border-[#14304a] flex flex-wrap items-center gap-4 text-[11px] text-zinc-300">
          <span class="flex items-center gap-1 text-sky-300 font-bold">
            <span>🛡️</span> Anti-Bypass Territorial: Cambiar el país en el navegador no anula bloqueos en backend
          </span>
          <span class="text-zinc-500">•</span>
          <span class="flex items-center gap-1 text-amber-300 font-semibold">
            <span>📒</span> Ledger Inmutable: Cambiar moneda visual no altera saldos históricos ni comisiones
          </span>
          <span class="text-zinc-500">•</span>
          <span class="flex items-center gap-1 text-rose-300 font-semibold">
            <span>⚖️</span> Cero Producción Automática: Todo país requiere validación jurídica y aprobación humana
          </span>
        </div>
      </div>

      <!-- SUBPESTAÑAS -->
      <div class="flex border-b border-[#193044] gap-1 overflow-x-auto pb-1 text-xs">
        <button id="tab-exp-registry" onclick="switchGlobalExpansionSubTab('registry')" class="px-4 py-2 rounded-t-lg font-bold text-sky-300 border-b-2 border-sky-400 bg-sky-950/30 flex items-center gap-2 cursor-pointer transition">
          <span>🗺️</span> Registro Regional
        </button>
        <button id="tab-exp-eligibility" onclick="switchGlobalExpansionSubTab('eligibility')" class="px-4 py-2 rounded-t-lg font-medium text-zinc-400 hover:text-zinc-200 border-b-2 border-transparent flex items-center gap-2 cursor-pointer transition">
          <span>🚧</span> Elegibilidad & Anti-Bypass
        </button>
        <button id="tab-exp-finance" onclick="switchGlobalExpansionSubTab('finance')" class="px-4 py-2 rounded-t-lg font-medium text-zinc-400 hover:text-zinc-200 border-b-2 border-transparent flex items-center gap-2 cursor-pointer transition">
          <span>💱</span> Pagos, FX & Ledger
        </button>
        <button id="tab-exp-legal" onclick="switchGlobalExpansionSubTab('legal')" class="px-4 py-2 rounded-t-lg font-medium text-zinc-400 hover:text-zinc-200 border-b-2 border-transparent flex items-center gap-2 cursor-pointer transition">
          <span>⚖️</span> Matriz Legal & Contratos
        </button>
        <button id="tab-exp-advisor" onclick="switchGlobalExpansionSubTab('advisor')" class="px-4 py-2 rounded-t-lg font-medium text-zinc-400 hover:text-zinc-200 border-b-2 border-transparent flex items-center gap-2 cursor-pointer transition">
          <span>🧠</span> AI Advisor & GO/NO-GO
        </button>
      </div>

      <!-- SUBTAB 1: REGISTRO REGIONAL -->
      <div id="subtab-exp-registry" class="space-y-4">
        <div class="p-5 rounded-xl bg-[#09131d] border border-[#162d42] space-y-4">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-sky-300">🗺️ Global Region Registry (Sin Habilitación Productiva Automática)</h3>
            <span class="text-[10px] px-2 py-0.5 rounded bg-amber-900/40 text-amber-300 border border-amber-700/40 font-mono">
              0 Países en Producción Real
            </span>
          </div>
          <div class="overflow-x-auto border border-[#162d42] rounded-xl">
            <table class="w-full text-left text-xs">
              <thead class="bg-[#0c1a27] text-zinc-400 border-b border-[#162d42]">
                <tr>
                  <th class="p-2.5">ISO</th>
                  <th class="p-2.5">Territorio</th>
                  <th class="p-2.5">Estado Verificable</th>
                  <th class="p-2.5">Locale / Moneda Visual</th>
                  <th class="p-2.5">Zona Horaria</th>
                  <th class="p-2.5">Estado Jurídico</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#162d42] text-zinc-200">
                <tr>
                  <td class="p-2.5 font-mono font-bold text-sky-300">CO</td>
                  <td class="p-2.5 font-bold">Colombia</td>
                  <td class="p-2.5"><span class="px-2 py-0.5 rounded bg-emerald-900/40 text-emerald-300 text-[10px] font-bold">HABILITADO_PARA_STAGING</span></td>
                  <td class="p-2.5 font-mono">es-CO / COP (Base USD)</td>
                  <td class="p-2.5 font-mono text-zinc-400">America/Bogota</td>
                  <td class="p-2.5 text-amber-300 text-[11px]">PENDIENTE_DE_VALIDACION</td>
                </tr>
                <tr>
                  <td class="p-2.5 font-mono font-bold text-sky-300">US / US-TX</td>
                  <td class="p-2.5 font-bold">Estados Unidos (Texas)</td>
                  <td class="p-2.5"><span class="px-2 py-0.5 rounded bg-amber-900/40 text-amber-300 text-[10px] font-bold">PENDIENTE_DE_VALIDACION</span></td>
                  <td class="p-2.5 font-mono">en-US / USD</td>
                  <td class="p-2.5 font-mono text-zinc-400">America/Chicago</td>
                  <td class="p-2.5 text-amber-300 text-[11px]">18 USC 2257 + HB 1181</td>
                </tr>
                <tr>
                  <td class="p-2.5 font-mono font-bold text-sky-300">BR</td>
                  <td class="p-2.5 font-bold">Brasil</td>
                  <td class="p-2.5"><span class="px-2 py-0.5 rounded bg-emerald-900/40 text-emerald-300 text-[10px] font-bold">HABILITADO_PARA_STAGING</span></td>
                  <td class="p-2.5 font-mono">pt-BR / BRL (Base USD)</td>
                  <td class="p-2.5 font-mono text-zinc-400">America/Sao_Paulo</td>
                  <td class="p-2.5 text-amber-300 text-[11px]">LGPD PENDIENTE</td>
                </tr>
                <tr>
                  <td class="p-2.5 font-mono font-bold text-sky-300">ES / DE</td>
                  <td class="p-2.5 font-bold">España / Alemania (Diferenciados)</td>
                  <td class="p-2.5"><span class="px-2 py-0.5 rounded bg-sky-900/40 text-sky-300 text-[10px] font-bold">STAGING / INVESTIGACION</span></td>
                  <td class="p-2.5 font-mono">es-ES / de-DE / EUR</td>
                  <td class="p-2.5 font-mono text-zinc-400">Europe/Madrid · Berlin</td>
                  <td class="p-2.5 text-amber-300 text-[11px]">GDPR + JMStV/KJM (DE)</td>
                </tr>
                <tr>
                  <td class="p-2.5 font-mono font-bold text-rose-400">XX-RESTRICTED</td>
                  <td class="p-2.5 font-bold text-rose-300">Territorio Sintético Restringido</td>
                  <td class="p-2.5"><span class="px-2 py-0.5 rounded bg-rose-900/50 text-rose-300 text-[10px] font-bold">RESTRINGIDO</span></td>
                  <td class="p-2.5 font-mono">BLOQUEADO</td>
                  <td class="p-2.5 font-mono text-zinc-400">UTC</td>
                  <td class="p-2.5 text-rose-400 font-bold text-[11px]">PROHIBICION MATERIAL</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- SUBTAB 2: ELEGIBILIDAD & ANTI-BYPASS -->
      <div id="subtab-exp-eligibility" class="hidden space-y-4">
        <div class="p-5 rounded-xl bg-[#09131d] border border-[#162d42] space-y-4">
          <h3 class="text-sm font-bold text-sky-300">🚧 Simulador de Country Eligibility Gate (Prueba de Anti-Bypass en Backend)</h3>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label class="block text-xs font-semibold text-zinc-300 mb-1">País Declarado en Navegador:</label>
              <select id="exp-declared-country" class="w-full bg-[#0d1c2b] border border-[#1b3a57] rounded-lg p-2 text-xs text-zinc-200">
                <option value="CO">CO — Colombia</option>
                <option value="US">US — Estados Unidos</option>
                <option value="BR">BR — Brasil</option>
                <option value="ES">ES — España</option>
                <option value="XX-RESTRICTED">XX-RESTRICTED — Bloqueado</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold text-zinc-300 mb-1">Señal Autoritativa / Red (Backend):</label>
              <select id="exp-inferred-region" class="w-full bg-[#0d1c2b] border border-[#1b3a57] rounded-lg p-2 text-xs text-zinc-200">
                <option value="XX-RESTRICTED">XX-RESTRICTED (Simular intento de elusión)</option>
                <option value="CO">CO — Colombia</option>
                <option value="BR">BR — Brasil</option>
                <option value="ES">ES — España</option>
              </select>
            </div>
            <div class="flex items-end">
              <button onclick="testRegionalEligibilityUI()" class="w-full py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs transition cursor-pointer">
                🛡️ Evaluar Elegibilidad en Backend
              </button>
            </div>
          </div>
          <pre id="exp-eligibility-output" class="p-3 rounded-lg bg-[#040a10] border border-[#142a3d] text-[11px] font-mono text-zinc-300 whitespace-pre-wrap">Presiona "Evaluar Elegibilidad en Backend" para comprobar el bloqueo territorial.</pre>
        </div>
      </div>

      <!-- SUBTAB 3: PAGOS, FX & LEDGER -->
      <div id="subtab-exp-finance" class="hidden space-y-4">
        <div class="p-5 rounded-xl bg-[#09131d] border border-[#162d42] space-y-4">
          <h3 class="text-sm font-bold text-emerald-300">💱 Proveedores Compatibles con Industria Adulta & Formateador Multimoneda</h3>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label class="block text-xs font-semibold text-zinc-300 mb-1">País de Presentación:</label>
              <select id="exp-fx-region" class="w-full bg-[#0d1c2b] border border-[#1b3a57] rounded-lg p-2 text-xs text-zinc-200">
                <option value="CO">CO (es-CO / COP)</option>
                <option value="US">US (en-US / USD)</option>
                <option value="BR">BR (pt-BR / BRL)</option>
                <option value="ES">ES (es-ES / EUR)</option>
                <option value="DE">DE (de-DE / EUR)</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold text-zinc-300 mb-1">Importe Base (USD):</label>
              <input type="number" id="exp-fx-usd" value="25" class="w-full bg-[#0d1c2b] border border-[#1b3a57] rounded-lg p-2 text-xs text-zinc-100 font-mono">
            </div>
            <div class="flex items-end">
              <button onclick="formatLocalePriceUI()" class="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition cursor-pointer">
                💱 Formatear con Intl & FX Sandbox
              </button>
            </div>
          </div>
          <pre id="exp-fx-output" class="p-3 rounded-lg bg-[#040a10] border border-[#142a3d] text-[11px] font-mono text-zinc-300 whitespace-pre-wrap">Moneda base estricta USD ($0.05/token). Stripe y PayPal bloqueados por incompatibilidad con industria adulta.</pre>
        </div>
      </div>

      <!-- SUBTAB 4: MATRIZ LEGAL & CONTRATOS -->
      <div id="subtab-exp-legal" class="hidden space-y-4">
        <div class="p-5 rounded-xl bg-[#09131d] border border-[#162d42] space-y-3 text-xs text-zinc-300">
          <h3 class="text-sm font-bold text-amber-300">⚖️ Gobernanza Jurídica y Contratos Localizados</h3>
          <p>• <strong>Traducciones Automáticas:</strong> Tienen estado <code>legallyBinding: false</code> y nunca sustituyen un contrato oficial aprobado.</p>
          <p>• <strong>Consentimiento Territorial:</strong> Una autorización de modelo en Colombia no habilita distribución mundial automática (ej. Alemania bloqueada sin consentimiento explícito).</p>
          <p>• <strong>Impuestos y Privacidad:</strong> Ley 1581 (CO), 18 USC 2257 / HB 1181 (US-TX), LGPD (BR), GDPR/JMStV (EU) marcados como <code>PENDIENTE_DE_VALIDACION</code> hasta dictamen profesional.</p>
        </div>
      </div>

      <!-- SUBTAB 5: AI ADVISOR & DEMO 5 FLUJOS -->
      <div id="subtab-exp-advisor" class="hidden space-y-4">
        <div class="p-5 rounded-xl bg-[#09131d] border border-[#162d42] space-y-4">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-sky-300">🧠 AI Global Expansion Advisor 39.0 (HITL) & Consola de Demostración</h3>
            <span class="text-[10px] px-2 py-0.5 rounded bg-purple-900/40 text-purple-300 border border-purple-700/40 font-bold">
              canExecuteAutonomously: false
            </span>
          </div>
          <div id="global-expansion-demo-terminal" class="w-full h-56 rounded-lg bg-[#03080e] border border-[#112638] p-3 text-[11px] font-mono text-zinc-300 overflow-y-auto whitespace-pre-wrap">
Terminal de Expansión Internacional 39.0 lista. Haz clic en "⚡ Demostración 5 Flujos" para validar CO, US/TX, BR, ES/DE y XX-RESTRICTED.
          </div>
        </div>
      </div>

    </section>
'''

EXPANSION_SCRIPTS_JS = '''
    // =============================================================
    // FASE 58: GLOBAL EXPANSION & REGIONAL COMPLIANCE CENTER 39.0
    // =============================================================

    function switchGlobalExpansionSubTab(tabName) {
      const tabs = ['registry', 'eligibility', 'finance', 'legal', 'advisor'];
      tabs.forEach(t => {
        const btn = document.getElementById('tab-exp-' + t);
        const sub = document.getElementById('subtab-exp-' + t);
        if (btn && sub) {
          if (t === tabName) {
            btn.className = 'px-4 py-2 rounded-t-lg font-bold text-sky-300 border-b-2 border-sky-400 bg-sky-950/30 flex items-center gap-2 cursor-pointer transition';
            sub.classList.remove('hidden');
          } else {
            btn.className = 'px-4 py-2 rounded-t-lg font-medium text-zinc-400 hover:text-zinc-200 border-b-2 border-transparent flex items-center gap-2 cursor-pointer transition';
            sub.classList.add('hidden');
          }
        }
      });
    }

    async function testRegionalEligibilityUI() {
      const declaredCountry = document.getElementById('exp-declared-country').value;
      const inferredTechRegion = document.getElementById('exp-inferred-region').value;
      const out = document.getElementById('exp-eligibility-output');
      try {
        const res = await fetch('/api/v1/global-expansion/eligibility/check', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: 'ui_demo_viewer',
            role: 'VIEWER',
            declaredCountry,
            inferredTechRegion,
            ageVerified: true,
            verifiedAge: 25,
            serviceRequested: 'LIVE_STREAM'
          })
        });
        const json = await res.json();
        out.textContent = JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error consultando elegibilidad: ' + err.message;
      }
    }

    async function formatLocalePriceUI() {
      const isoCode = document.getElementById('exp-fx-region').value;
      const amountUsd = parseFloat(document.getElementById('exp-fx-usd').value || '25');
      const out = document.getElementById('exp-fx-output');
      try {
        const res = await fetch('/api/v1/global-expansion/locale/format', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ isoCode, amountUsd })
        });
        const json = await res.json();
        out.textContent = JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error formateando locale: ' + err.message;
      }
    }

    async function runGlobalExpansionDemoUI() {
      switchView('global-expansion');
      switchGlobalExpansionSubTab('advisor');
      const term = document.getElementById('global-expansion-demo-terminal');
      if (!term) return;
      term.textContent = '🚀 Ejecutando Demostración Integral de 5 Flujos (CO, US/TX, BR, ES/DE, XX-RESTRICTED)...\\n';
      try {
        const res = await fetch('/api/v1/global-expansion/demonstration');
        const json = await res.json();
        if (json.status === 'ok') {
          term.textContent = JSON.stringify(json.data, null, 2);
          showSystemChatNotice('🌍 Demostración de Expansión Internacional 39.0 completada (5 flujos verificados).');
        }
      } catch (err) {
        term.textContent += 'Error: ' + err.message;
      }
    }
'''

def inject_file(file_path):
    print(f"Inyectando Fase 58 en {file_path}...")
    with open(file_path, 'r', encoding='utf-8') as f:
        html = f.read()

    # 1. Opción en platform-tool-select
    old_opt = '<option value="global-translation">🌐 AI Translation & Multilingual Hub 38.0 (Fase 57)</option>'
    new_opt = old_opt + '\n              <option value="global-expansion">🌍 Global Expansion & Compliance Center 39.0 (Fase 58)</option>'
    if old_opt in html and 'value="global-expansion"' not in html:
        html = html.replace(old_opt, new_opt)
        print("✓ Opción añadida a platform-tool-select")

    # 2. Sección HTML antes de </main>
    if 'id="view-global-expansion"' not in html:
        html = html.replace('</main>', EXPANSION_SECTION_HTML + '\n  </main>')
        print("✓ Sección #view-global-expansion inyectada")

    # 3. Atajo Alt+W (World / Global Expansion)
    old_shortcut = "if (e.altKey && (e.key === 't' || e.key === 'T')) {"
    new_shortcut = """if (e.altKey && (e.key === 'w' || e.key === 'W')) {
          e.preventDefault();
          switchView('global-expansion');
          showSystemChatNotice('🌍 Centro de Mando: Global Expansion & Regional Compliance Center 39.0 abierto (Fase 58).');
          const sel = document.getElementById('platform-tool-select');
          if (sel) sel.value = 'global-expansion';
        }
        
        """ + old_shortcut
    if old_shortcut in html and "e.key === 'w' || e.key === 'W'" not in html:
        html = html.replace(old_shortcut, new_shortcut)
        print("✓ Atajo Alt+W registrado")

    # 4. Scripts JS
    if 'function switchGlobalExpansionSubTab' not in html:
        last_script_idx = html.rfind('</script>')
        if last_script_idx != -1:
            html = html[:last_script_idx] + EXPANSION_SCRIPTS_JS + '\n  ' + html[last_script_idx:]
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
