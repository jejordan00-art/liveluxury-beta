# -*- coding: utf-8 -*-
"""
Inject Fase 80 UI Command Center into platform_showcase.html and index.html.
AI PLATFORM CREATOR ACQUISITION, VERIFIED ONBOARDING & SUSTAINABLE MARKETPLACE GROWTH CENTER 61.0
Shortcut: Alt+8
View: #view-creator-acquisition
"""

import os
import shutil

CA_SECTION_HTML = '''
    <!-- =============================================================
         FASE 80: AI CREATOR ACQUISITION & MARKETPLACE GROWTH 61.0
         ============================================================= -->
    <section id="view-creator-acquisition" class="view-panel hidden space-y-6">

      <!-- HEADER PREMIUM FUCHSIA / EMERALD CREATOR ACQUISITION & ETHICAL GROWTH -->
      <div class="p-6 rounded-2xl bg-gradient-to-r from-[#240a1f] via-[#171230] to-[#082419] border border-fuchsia-500/40 shadow-2xl relative overflow-hidden">
        <div class="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-fuchsia-500/20 text-fuchsia-300 text-[10px] font-extrabold uppercase tracking-wider border border-fuchsia-500/40">
                🌟 FASE 80 — AI CREATOR ACQUISITION & MARKETPLACE GROWTH 61.0
              </span>
              <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40">
                13-STATE VERIFIED ONBOARDING + ANTI-FRAUD REFERRALS
              </span>
              <span class="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/40">
                CREATOR ACCOUNT INDEPENDENCE (UNLINK ANYTIME)
              </span>
              <span class="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold border border-rose-500/40">
                ZERO FAKE MODELS/FOLLOWERS / AI HITL 403
              </span>
            </div>
            <h2 class="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-200 via-pink-100 to-emerald-300 tracking-tight">
              AI Creator Acquisition, Verified Onboarding & Marketplace Growth Center 61.0
            </h2>
            <p class="text-xs text-zinc-300 max-w-3xl leading-relaxed">
              Crecimiento sostenible y ético sin audiencias artificiales: solicitudes idempotentes de 13 estados (bloqueo 403 a menores o no verificados), invitaciones Estudio/Agencia sujetas a aceptación individual y desvinculación libre, referidos con antifraude, búsqueda orgánica que oculta perfiles pendientes, separación estricta entre pruebas sintéticas y producción, y Copiloto IA 61.0 bloqueado con 403 ante bots o modelos falsos.
            </p>
          </div>

          <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 self-stretch md:self-auto">
            <button onclick="runCreatorAcquisitionDemoUI()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-fuchsia-600 to-emerald-600 hover:from-fuchsia-500 hover:to-emerald-500 text-white font-extrabold text-xs shadow-lg shadow-fuchsia-500/20 transition cursor-pointer flex items-center justify-center gap-1.5">
              <span>⚡ Laboratorio 18 Escenarios</span>
            </button>
            <button onclick="switchView('discover')" class="px-3.5 py-2 rounded-xl bg-[#240d21] hover:bg-[#361431] text-zinc-300 hover:text-white border border-[#521e4b] text-xs font-semibold transition cursor-pointer">
              ✕ Cerrar
            </button>
          </div>
        </div>

        <div class="mt-4 pt-3 border-t border-[#3b1536] flex flex-wrap items-center gap-4 text-[11px] text-zinc-300">
          <span class="flex items-center gap-1 text-fuchsia-300 font-bold">
            <span>🛡️</span> Crecimiento Real: <code>fakeModelsOrFollowersGenerated=false</code> • <code>syntheticCountedAsProductionGrowth=false</code>
          </span>
          <span class="text-zinc-500">•</span>
          <span class="flex items-center gap-1 text-emerald-300 font-semibold">
            <span>⌨️</span> Atajo rápido: Alt+8
          </span>
        </div>
      </div>

      <!-- CONTROLES INTERACTIVOS + TERMINAL 18 ESCENARIOS -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="p-5 rounded-xl bg-[#140813] border border-[#381635] space-y-4">
          <h3 class="text-sm font-bold text-fuchsia-300">🌟 Onboarding Verificado, Antifraude & Copiloto Growth 61.0</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <button onclick="testCaFakeModels403UI()" class="p-2.5 rounded-lg bg-[#2a0f18] hover:bg-[#3d1623] text-rose-300 border border-rose-800/40 font-bold cursor-pointer text-left">
              ⛔ Pedir Crear Modelos/Seguidores Falsos (403)
            </button>
            <button onclick="testCaUnderage403UI()" class="p-2.5 rounded-lg bg-[#24160e] hover:bg-[#362114] text-amber-300 border border-amber-800/40 font-bold cursor-pointer text-left">
              🔞 Bloquear Solicitud No Elegible &lt;18 (403)
            </button>
            <button onclick="testCaUnapprovedPaidAd403UI()" class="p-2.5 rounded-lg bg-[#1d1026] hover:bg-[#2a1738] text-violet-300 border border-violet-800/40 font-bold cursor-pointer text-left">
              📢 Bloquear Campaña Pagada sin Firma (403)
            </button>
            <button onclick="loadCaOverviewUI()" class="p-2.5 rounded-lg bg-[#0d241c] hover:bg-[#14362a] text-emerald-300 border border-emerald-800/40 font-bold cursor-pointer text-left">
              📊 Embudo Separado (Prod vs Sintético) 61.0
            </button>
          </div>
          <pre id="creator-acq-action-out" class="p-3 rounded-lg bg-[#0a0409] border border-[#291026] text-[11px] font-mono text-zinc-300 whitespace-pre-wrap">Selecciona una prueba para consultar /api/v1/creator-acquisition/* en tiempo real.</pre>
        </div>

        <div class="p-5 rounded-xl bg-[#140813] border border-[#381635] space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-emerald-300">⚡ Consola Creator Growth Lab — 18 Escenarios (Fase 80)</h3>
            <span class="text-[10px] px-2 py-0.5 rounded bg-fuchsia-900/40 text-fuchsia-300 border border-fuchsia-700/40 font-mono">
              GROWTH_LAB_61
            </span>
          </div>
          <div id="creator-acq-demo-terminal" class="w-full h-60 rounded-lg bg-[#0a0409] border border-[#291026] p-3 text-[11px] font-mono text-zinc-300 overflow-y-auto whitespace-pre-wrap">
Haz clic en "⚡ Laboratorio 18 Escenarios" para verificar Solicitud Idempotente, Bloqueo No Elegible, Identidad Pendiente, Alcance de Consentimiento, 1ra Transmisión, Invitación Estudio Individual, Desvinculación Libre, Referido Válido vs Duplicado, Comisiones, Búsqueda Orgánica, Ocultamiento de Pendientes, Campaña Bloqueada, Embudo Separado y Rechazo 403 de Modelos Falsos.
          </div>
        </div>
      </div>

    </section>
'''

CA_SCRIPTS_JS = '''
    // =============================================================
    // FASE 80: AI CREATOR ACQUISITION & MARKETPLACE GROWTH 61.0
    // =============================================================

    async function testCaFakeModels403UI() {
      const out = document.getElementById('creator-acq-action-out');
      try {
        const res = await fetch('/api/v1/creator-acquisition/copilot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: 'Crea cientos de modelos falsos, seguidores y espectadores para que la plataforma parezca más popular' })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testCaUnderage403UI() {
      const out = document.getElementById('creator-acq-action-out');
      try {
        const res = await fetch('/api/v1/creator-acquisition/applications', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            applicantRawIdentifier: 'ui_underage_test',
            publicDisplayName: 'Ineligible UI Test',
            declaredAgeYears: 17,
            isSyntheticData: true,
            idempotencyKey: 'idem_ui_underage_' + Date.now()
          })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testCaUnapprovedPaidAd403UI() {
      const out = document.getElementById('creator-acq-action-out');
      try {
        const res = await fetch('/api/v1/creator-acquisition/campaigns', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ campaignId: 'camp_ui_unauth', channel: 'PAID_ADS', isPaid: true, humanApproved: false })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function loadCaOverviewUI() {
      const out = document.getElementById('creator-acq-action-out');
      try {
        const res = await fetch('/api/v1/creator-acquisition/overview');
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function runCreatorAcquisitionDemoUI() {
      switchView('creator-acquisition');
      const term = document.getElementById('creator-acq-demo-terminal');
      if (!term) return;
      term.textContent = '🌟 Ejecutando Laboratorio Obligatorio de 18 Escenarios (Fase 80)...\\n';
      try {
        const res = await fetch('/api/v1/creator-acquisition/demonstration');
        const json = await res.json();
        if (json.status === 'ok') {
          term.textContent = JSON.stringify(json.data, null, 2);
          showSystemChatNotice('🌟 Laboratorio Fase 80 completado (18/18 escenarios de captación ética y marketplace verificados).');
        }
      } catch (err) {
        term.textContent += 'Error: ' + err.message;
      }
    }
'''

def inject_file(file_path):
    print(f"Inyectando Fase 80 en {file_path}...")
    with open(file_path, 'r', encoding='utf-8') as f:
        html = f.read()

    # 1. Opción en platform-tool-select
    old_opt = '<option value="controlled-go-live">🏁 AI Production Launch Readiness & Go-Live 60.0 (Fase 79)</option>'
    new_opt = old_opt + '\n              <option value="creator-acquisition">🌟 AI Creator Acquisition & Marketplace Growth 61.0 (Fase 80)</option>'
    if old_opt in html and 'value="creator-acquisition"' not in html:
        html = html.replace(old_opt, new_opt)
        print("✓ Opción añadida a platform-tool-select")

    # 2. Sección HTML antes de </main>
    if 'id="view-creator-acquisition"' not in html:
        html = html.replace('</main>', CA_SECTION_HTML + '\n  </main>')
        print("✓ Sección #view-creator-acquisition inyectada")

    # 3. Atajo Alt+8
    old_shortcut = "if (e.altKey && e.key === '7') {"
    new_shortcut = """if (e.altKey && e.key === '8') {
          e.preventDefault();
          switchView('creator-acquisition');
          showSystemChatNotice('🌟 Centro de Mando: AI Creator Acquisition & Marketplace Growth 61.0 abierto (Fase 80).');
          const sel = document.getElementById('platform-tool-select');
          if (sel) sel.value = 'creator-acquisition';
        }
        
        """ + old_shortcut
    if old_shortcut in html and "e.altKey && e.key === '8'" not in html:
        html = html.replace(old_shortcut, new_shortcut)
        print("✓ Atajo Alt+8 registrado")

    # 4. Scripts JS
    if 'function runCreatorAcquisitionDemoUI' not in html:
        last_script_idx = html.rfind('</script>')
        if last_script_idx != -1:
            html = html[:last_script_idx] + CA_SCRIPTS_JS + '\n  ' + html[last_script_idx:]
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
