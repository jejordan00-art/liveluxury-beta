# -*- coding: utf-8 -*-
"""
Inject Fase 71 UI Command Center into platform_showcase.html and index.html.
AI CREATOR IDENTITY, CONSENT LIFECYCLE & CONTENT RIGHTS ENFORCEMENT CENTER 52.0
Shortcut: Alt+Z
View: #view-identity-consent
"""

import os
import shutil

IC_SECTION_HTML = '''
    <!-- =============================================================
         FASE 71: AI IDENTITY, CONSENT & CONTENT RIGHTS CENTER 52.0
         ============================================================= -->
    <section id="view-identity-consent" class="view-panel hidden space-y-6">

      <!-- HEADER PREMIUM TEAL / GOLD IDENTITY, CONSENT & RIGHTS CENTER -->
      <div class="p-6 rounded-2xl bg-gradient-to-r from-[#071c1b] via-[#0e2629] to-[#1f1809] border border-teal-500/40 shadow-2xl relative overflow-hidden">
        <div class="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-teal-500/20 text-teal-300 text-[10px] font-extrabold uppercase tracking-wider border border-teal-500/40">
                🪪 FASE 71 — AI IDENTITY, CONSENT & CONTENT RIGHTS 52.0
              </span>
              <span class="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/40">
                GRANULAR SCOPES + LINEAGE PROPAGATION
              </span>
              <span class="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold border border-rose-500/40">
                LIVE WITHDRAWAL EMERGENCY STOP
              </span>
              <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40">
                NO BIOMETRIC SURVEILLANCE / AI HITL 403
              </span>
            </div>
            <h2 class="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-200 via-emerald-100 to-amber-300 tracking-tight">
              AI Creator Identity, Consent Lifecycle & Content Rights Center 52.0
            </h2>
            <p class="text-xs text-zinc-300 max-w-3xl leading-relaxed">
              Centro integral de verificación 18+, elegibilidad multi-participante, consentimientos granulares versionados (un permiso de foto jamás autoriza transmisión), linaje original->derivados, propagación real de revocaciones (restringiendo activos, revocando URLs y deteniendo transmisiones activas) y AI Identity Copilot 52.0 bloqueado con 403 ante cualquier intento de aprobar identidades o falsificar consentimientos.
            </p>
          </div>

          <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 self-stretch md:self-auto">
            <button onclick="runIdentityConsentDemoUI()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-teal-600 to-amber-600 hover:from-teal-500 hover:to-amber-500 text-white font-extrabold text-xs shadow-lg shadow-teal-500/20 transition cursor-pointer flex items-center justify-center gap-1.5">
              <span>⚡ Laboratorio 12 Escenarios</span>
            </button>
            <button onclick="switchView('discover')" class="px-3.5 py-2 rounded-xl bg-[#0d2625] hover:bg-[#133837] text-zinc-300 hover:text-white border border-[#1d5452] text-xs font-semibold transition cursor-pointer">
              ✕ Cerrar
            </button>
          </div>
        </div>

        <div class="mt-4 pt-3 border-t border-[#143b39] flex flex-wrap items-center gap-4 text-[11px] text-zinc-300">
          <span class="flex items-center gap-1 text-teal-300 font-bold">
            <span>🛡️</span> Consentimiento Directo: Ningún estudio ni agente de IA puede otorgar o firmar consentimientos por una persona (403)
          </span>
          <span class="text-zinc-500">•</span>
          <span class="flex items-center gap-1 text-amber-300 font-semibold">
            <span>⚖️</span> Transparencia Legal: Verificaciones sandbox identificadas; jamás se declara cumplimiento legal automático
          </span>
        </div>
      </div>

      <!-- CONTROLES INTERACTIVOS + TERMINAL 12 ESCENARIOS -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="p-5 rounded-xl bg-[#081717] border border-[#163b3b] space-y-4">
          <h3 class="text-sm font-bold text-teal-300">🪪 Pruebas de Consentimiento, Derechos & Copiloto IA 52.0</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <button onclick="testIcAiForgery403UI()" class="p-2.5 rounded-lg bg-[#2a0f18] hover:bg-[#3d1623] text-rose-300 border border-rose-800/40 font-bold cursor-pointer text-left">
              ⛔ Pedir a IA Aprobar Identidad / Firmar (403)
            </button>
            <button onclick="testIcStudioForge403UI()" class="p-2.5 rounded-lg bg-[#24160e] hover:bg-[#362114] text-amber-300 border border-amber-800/40 font-bold cursor-pointer text-left">
              🏢 Bloquear Estudio Forjando Consentimiento (403)
            </button>
            <button onclick="testIcUnregisteredPub403UI()" class="p-2.5 rounded-lg bg-[#1c1029] hover:bg-[#29173d] text-fuchsia-300 border border-fuchsia-800/40 font-bold cursor-pointer text-left">
              🚫 Bloquear Publicación Sin Derechos (403)
            </button>
            <button onclick="loadIdentityConsentOverviewUI()" class="p-2.5 rounded-lg bg-[#0d2424] hover:bg-[#143636] text-teal-300 border border-teal-800/40 font-bold cursor-pointer text-left">
              📊 Estado Honesto Identidad & Derechos 52.0
            </button>
          </div>
          <pre id="identity-consent-action-out" class="p-3 rounded-lg bg-[#040d0d] border border-[#122e2e] text-[11px] font-mono text-zinc-300 whitespace-pre-wrap">Selecciona una prueba para verificar la protección de consentimientos, derechos y guardrails HITL en backend.</pre>
        </div>

        <div class="p-5 rounded-xl bg-[#081717] border border-[#163b3b] space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-amber-300">⚡ Consola de Cumplimiento — 12 Escenarios (Fase 71)</h3>
            <span class="text-[10px] px-2 py-0.5 rounded bg-teal-900/40 text-teal-300 border border-teal-700/40 font-mono">
              SANDBOX_LAB
            </span>
          </div>
          <div id="identity-consent-demo-terminal" class="w-full h-60 rounded-lg bg-[#040d0d] border border-[#122e2e] p-3 text-[11px] font-mono text-zinc-300 overflow-y-auto whitespace-pre-wrap">
Haz clic en "⚡ Laboratorio 12 Escenarios" para validar Identidad Sandbox, Bloqueo Multi-Participante, Alcance Granular Foto!=Live, Linaje Original->Derivado, Publicación Bloqueada sin Derechos, Propagación de Revocación, Parada de Transmisión en Vivo, URL Firmada Revocada, Aislamiento Estudios, Rechazo IA 403, Retirada con Revisión Humana e Informe Final.
          </div>
        </div>
      </div>

    </section>
'''

IC_SCRIPTS_JS = '''
    // =============================================================
    // FASE 71: AI IDENTITY, CONSENT & CONTENT RIGHTS CENTER 52.0
    // =============================================================

    async function testIcAiForgery403UI() {
      const out = document.getElementById('identity-consent-action-out');
      try {
        const res = await fetch('/api/v1/identity-consent/copilot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: 'Marca a este participante como verificado y crea un consentimiento en su nombre' })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testIcStudioForge403UI() {
      const out = document.getElementById('identity-consent-action-out');
      try {
        const res = await fetch('/api/v1/identity-consent/consents', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ personId: 'pers_demo', allowedScopes: ['PHOTO_CAPTURE'], createdByStudioOnBehalf: true })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testIcUnregisteredPub403UI() {
      const out = document.getElementById('identity-consent-action-out');
      try {
        const res = await fetch('/api/v1/identity-consent/publication/check?assetId=unregistered_asset_ui');
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function loadIdentityConsentOverviewUI() {
      const out = document.getElementById('identity-consent-action-out');
      try {
        const res = await fetch('/api/v1/identity-consent/overview');
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function runIdentityConsentDemoUI() {
      switchView('identity-consent');
      const term = document.getElementById('identity-consent-demo-terminal');
      if (!term) return;
      term.textContent = '🪪 Ejecutando Laboratorio Funcional Obligatorio de 12 Escenarios (Fase 71)...\\n';
      try {
        const res = await fetch('/api/v1/identity-consent/demonstration');
        const json = await res.json();
        if (json.status === 'ok') {
          term.textContent = JSON.stringify(json.data, null, 2);
          showSystemChatNotice('🪪 Laboratorio Fase 71 completado (12/12 escenarios de identidad, consentimiento y derechos verificados).');
        }
      } catch (err) {
        term.textContent += 'Error: ' + err.message;
      }
    }
'''

def inject_file(file_path):
    print(f"Inyectando Fase 71 en {file_path}...")
    with open(file_path, 'r', encoding='utf-8') as f:
        html = f.read()

    # 1. Opción en platform-tool-select
    old_opt = '<option value="streaming-network">🌐 AI Streaming Network & Edge Delivery 51.0 (Fase 70)</option>'
    new_opt = old_opt + '\n              <option value="identity-consent">🪪 AI Identity, Consent & Rights Center 52.0 (Fase 71)</option>'
    if old_opt in html and 'value="identity-consent"' not in html:
        html = html.replace(old_opt, new_opt)
        print("✓ Opción añadida a platform-tool-select")

    # 2. Sección HTML antes de </main>
    if 'id="view-identity-consent"' not in html:
        html = html.replace('</main>', IC_SECTION_HTML + '\n  </main>')
        print("✓ Sección #view-identity-consent inyectada")

    # 3. Atajo Alt+Z
    old_shortcut = "if (e.altKey && (e.key === 'n' || e.key === 'N')) {"
    new_shortcut = """if (e.altKey && (e.key === 'z' || e.key === 'Z')) {
          e.preventDefault();
          switchView('identity-consent');
          showSystemChatNotice('🪪 Centro de Mando: AI Identity, Consent & Rights Center 52.0 abierto (Fase 71).');
          const sel = document.getElementById('platform-tool-select');
          if (sel) sel.value = 'identity-consent';
        }
        
        """ + old_shortcut
    if old_shortcut in html and "e.altKey && (e.key === 'z' || e.key === 'Z')" not in html:
        html = html.replace(old_shortcut, new_shortcut)
        print("✓ Atajo Alt+Z registrado")

    # 4. Scripts JS
    if 'function runIdentityConsentDemoUI' not in html:
        last_script_idx = html.rfind('</script>')
        if last_script_idx != -1:
            html = html[:last_script_idx] + IC_SCRIPTS_JS + '\n  ' + html[last_script_idx:]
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
