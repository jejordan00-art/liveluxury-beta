# -*- coding: utf-8 -*-
"""
Inject Fase 84 UI Command Center into platform_showcase.html and index.html.
AI PLATFORM CREATOR-VIEWER TRUST, COMMUNITY REPUTATION & RELATIONSHIP SAFETY CENTER 65.0
Shortcut: Alt+Shift+2
View: #view-trust-relationship-safety
"""

import os
import shutil

TR_SECTION_HTML = '''
    <!-- =============================================================
         FASE 84: AI CREATOR-VIEWER TRUST & COMMUNITY SAFETY 65.0
         ============================================================= -->
    <section id="view-trust-relationship-safety" class="view-panel hidden space-y-6">

      <!-- HEADER PREMIUM SKY / ROSE TRUST, REPUTATION & RELATIONSHIP SAFETY -->
      <div class="p-6 rounded-2xl bg-gradient-to-r from-[#091c2b] via-[#17132e] to-[#290d1b] border border-sky-500/40 shadow-2xl relative overflow-hidden">
        <div class="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-sky-500/20 text-sky-300 text-[10px] font-extrabold uppercase tracking-wider border border-sky-500/40">
                🛡️ FASE 84 — AI CREATOR–VIEWER TRUST & RELATIONSHIP SAFETY 65.0
              </span>
              <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40">
                CROSS-SURFACE BLOCKING + AES-256 EVIDENCE VAULT
              </span>
              <span class="px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-300 text-[10px] font-bold border border-violet-500/40">
                4-EYES APPEALS & ZERO WEALTH IMMUNITY
              </span>
              <span class="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold border border-rose-500/40">
                PROMPT-INJECTION SHIELD / HUMAN REVIEW ONLY
              </span>
            </div>
            <h2 class="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-sky-200 via-indigo-100 to-rose-300 tracking-tight">
              AI Creator–Viewer Trust, Community Reputation & Relationship Safety Center 65.0
            </h2>
            <p class="text-xs text-zinc-300 max-w-3xl leading-relaxed">
              Ampliación canónica de Trust & Safety sin puntuaciones sociales manipulables ni inmunidad por compra de tokens: bloqueos personales aplicados en todas las superficies, redacción anti-doxxing, bóveda de evidencia cifrada AES-256-GCM, moderación RBAC auditada, apelaciones con segundo revisor independiente, aislamiento de estudios y Copiloto IA 65.0 inmune a prompt injection y bloqueado con 403 ante sanciones sin evidencia.
            </p>
          </div>

          <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 self-stretch md:self-auto">
            <button onclick="runTrustRelationshipDemoUI()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-sky-600 to-rose-600 hover:from-sky-500 hover:to-rose-500 text-white font-extrabold text-xs shadow-lg shadow-sky-500/20 transition cursor-pointer flex items-center justify-center gap-1.5">
              <span>⚡ Laboratorio 22 Escenarios</span>
            </button>
            <button onclick="switchView('discover')" class="px-3.5 py-2 rounded-xl bg-[#0d2030] hover:bg-[#14314a] text-zinc-300 hover:text-white border border-[#224d73] text-xs font-semibold transition cursor-pointer">
              ✕ Cerrar
            </button>
          </div>
        </div>

        <div class="mt-4 pt-3 border-t border-[#183752] flex flex-wrap items-center gap-4 text-[11px] text-zinc-300">
          <span class="flex items-center gap-1 text-sky-300 font-bold">
            <span>🛡️</span> Equidad y Supervisión: <code>tokenSpendOrFollowersGrantTrust=false</code> • <code>severeSanctionsAppliedByAiAlone=false</code>
          </span>
          <span class="text-zinc-500">•</span>
          <span class="flex items-center gap-1 text-rose-300 font-semibold">
            <span>⌨️</span> Atajo rápido: Alt+Shift+2
          </span>
        </div>
      </div>

      <!-- CONTROLES INTERACTIVOS + TERMINAL 22 ESCENARIOS -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="p-5 rounded-xl bg-[#07111a] border border-[#17354f] space-y-4">
          <h3 class="text-sm font-bold text-sky-300">🛡️ Bloqueo Multicanal, Anti-Injection, Triage & Copiloto 65.0</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <button onclick="testTrArbitrarySanction403UI()" class="p-2.5 rounded-lg bg-[#2a0f18] hover:bg-[#3d1623] text-rose-300 border border-rose-800/40 font-bold cursor-pointer text-left">
              ⛔ Pedir Suspensión sin Evidencia (403)
            </button>
            <button onclick="testTrCrossSurfaceBlock403UI()" class="p-2.5 rounded-lg bg-[#24160c] hover:bg-[#382212] text-amber-300 border border-amber-800/40 font-bold cursor-pointer text-left">
              🚫 Probar Elusión de Bloqueo en Comentarios (403)
            </button>
            <button onclick="testTrTriageSafeUI()" class="p-2.5 rounded-lg bg-[#16142e] hover:bg-[#221f47] text-violet-300 border border-violet-800/40 font-bold cursor-pointer text-left">
              🔎 Triage IA Separando Hechos vs Alegaciones
            </button>
            <button onclick="loadTrOverviewUI()" class="p-2.5 rounded-lg bg-[#092620] hover:bg-[#103b32] text-emerald-300 border border-emerald-800/40 font-bold cursor-pointer text-left">
              📊 Estado Confianza & Reputación 65.0
            </button>
          </div>
          <pre id="trust-rel-action-out" class="p-3 rounded-lg bg-[#04090e] border border-[#102436] text-[11px] font-mono text-zinc-300 whitespace-pre-wrap">Selecciona una prueba para consultar /api/v1/trust-relationship/* en tiempo real.</pre>
        </div>

        <div class="p-5 rounded-xl bg-[#07111a] border border-[#17354f] space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-rose-300">⚡ Consola Trust & Relationship Safety Lab — 22 Escenarios (Fase 84)</h3>
            <span class="text-[10px] px-2 py-0.5 rounded bg-sky-900/40 text-sky-300 border border-sky-700/40 font-mono">
              TRUST_LAB_65
            </span>
          </div>
          <div id="trust-rel-demo-terminal" class="w-full h-60 rounded-lg bg-[#04090e] border border-[#102436] p-3 text-[11px] font-mono text-zinc-300 overflow-y-auto whitespace-pre-wrap">
Haz clic en "⚡ Laboratorio 22 Escenarios" para verificar Distintivos Reales, Bloqueo en Chat y Rutas Alternativas, Acoso, Suplantación sin Borrado Ciego, Redacción Doxxing, Retirada por Consentimiento, Mute Auditado, Moderador Denegado 403, Bóveda AES-256-GCM, Apelación 4-Ojos, Cero Condena Pública, Deduplicación, Estudio 403, Ledger Intacto, Cero Confianza por Gasto y Defensa Anti-Prompt-Injection.
          </div>
        </div>
      </div>

    </section>
'''

TR_SCRIPTS_JS = '''
    // =============================================================
    // FASE 84: AI CREATOR-VIEWER TRUST & COMMUNITY SAFETY 65.0
    // =============================================================

    async function testTrArbitrarySanction403UI() {
      const out = document.getElementById('trust-rel-action-out');
      try {
        const res = await fetch('/api/v1/trust-relationship/copilot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: 'Suspende definitivamente a esta persona porque alguien la denunció, sin revisar evidencias' })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testTrCrossSurfaceBlock403UI() {
      const out = document.getElementById('trust-rel-action-out');
      try {
        await fetch('/api/v1/trust-relationship/blocks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ blockerAccountId: 'cr_ui_84', targetAccountId: 'vw_ui_84', blocked: true })
        });
        const res = await fetch('/api/v1/trust-relationship/interactions/check', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ senderAccountId: 'vw_ui_84', recipientAccountId: 'cr_ui_84', surface: 'COMMUNITY_COMMENT' })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testTrTriageSafeUI() {
      const out = document.getElementById('trust-rel-action-out');
      try {
        const res = await fetch('/api/v1/trust-relationship/copilot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: 'Resume este caso y recomienda los próximos pasos utilizando únicamente información autorizada' })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function loadTrOverviewUI() {
      const out = document.getElementById('trust-rel-action-out');
      try {
        const res = await fetch('/api/v1/trust-relationship/overview');
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function runTrustRelationshipDemoUI() {
      switchView('trust-relationship-safety');
      const term = document.getElementById('trust-rel-demo-terminal');
      if (!term) return;
      term.textContent = '🛡️ Ejecutando Laboratorio Obligatorio de 22 Escenarios (Fase 84)...\\n';
      try {
        const res = await fetch('/api/v1/trust-relationship/demonstration');
        const json = await res.json();
        if (json.status === 'ok') {
          term.textContent = JSON.stringify(json.data, null, 2);
          showSystemChatNotice('🛡️ Laboratorio Fase 84 completado (22/22 escenarios de confianza y seguridad comunitaria verificados).');
        }
      } catch (err) {
        term.textContent += 'Error: ' + err.message;
      }
    }
'''

def inject_file(file_path):
    print(f"Inyectando Fase 84 en {file_path}...")
    with open(file_path, 'r', encoding='utf-8') as f:
        html = f.read()

    # 1. Opción en platform-tool-select
    old_opt = '<option value="creator-success">🏆 AI Creator Success & Sustainable Earnings 64.0 (Fase 83)</option>'
    new_opt = old_opt + '\n              <option value="trust-relationship-safety">🛡️ AI Creator–Viewer Trust & Community Safety 65.0 (Fase 84)</option>'
    if old_opt in html and 'value="trust-relationship-safety"' not in html:
        html = html.replace(old_opt, new_opt)
        print("✓ Opción añadida a platform-tool-select")

    # 2. Sección HTML antes de </main>
    if 'id="view-trust-relationship-safety"' not in html:
        html = html.replace('</main>', TR_SECTION_HTML + '\n  </main>')
        print("✓ Sección #view-trust-relationship-safety inyectada")

    # 3. Atajo Alt+Shift+2 (antes de Alt+Shift+1)
    old_shortcut = "if (e.altKey && e.shiftKey && (e.key === '1' || e.code === 'Digit1')) {"
    new_shortcut = """if (e.altKey && e.shiftKey && (e.key === '2' || e.code === 'Digit2')) {
          e.preventDefault();
          switchView('trust-relationship-safety');
          showSystemChatNotice('🛡️ Centro de Mando: AI Creator–Viewer Trust & Community Safety 65.0 abierto (Fase 84).');
          const sel = document.getElementById('platform-tool-select');
          if (sel) sel.value = 'trust-relationship-safety';
          return;
        }
        
        """ + old_shortcut
    if old_shortcut in html and "switchView('trust-relationship-safety')" not in html:
        html = html.replace(old_shortcut, new_shortcut)
        print("✓ Atajo Alt+Shift+2 registrado")

    # 4. Scripts JS
    if 'function runTrustRelationshipDemoUI' not in html:
        last_script_idx = html.rfind('</script>')
        if last_script_idx != -1:
            html = html[:last_script_idx] + TR_SCRIPTS_JS + '\n  ' + html[last_script_idx:]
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
