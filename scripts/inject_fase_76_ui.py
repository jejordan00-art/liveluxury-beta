# -*- coding: utf-8 -*-
"""
Inject Fase 76 UI Command Center into platform_showcase.html and index.html.
AI PLATFORM REAL USER MONITORING, DIGITAL EXPERIENCE INTELLIGENCE & QUALITY OF EXPERIENCE CENTER 57.0
Shortcut: Alt+4
View: #view-digital-experience
"""

import os
import shutil

DX_SECTION_HTML = '''
    <!-- =============================================================
         FASE 76: AI REAL USER MONITORING & DIGITAL EXPERIENCE 57.0
         ============================================================= -->
    <section id="view-digital-experience" class="view-panel hidden space-y-6">

      <!-- HEADER PREMIUM VIOLET / CYAN DIGITAL EXPERIENCE & QoE CENTER -->
      <div class="p-6 rounded-2xl bg-gradient-to-r from-[#160c29] via-[#101c33] to-[#082124] border border-violet-500/40 shadow-2xl relative overflow-hidden">
        <div class="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-violet-500/20 text-violet-300 text-[10px] font-extrabold uppercase tracking-wider border border-violet-500/40">
                📈 FASE 76 — AI RUM, DIGITAL EXPERIENCE & QoE 57.0
              </span>
              <span class="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-bold border border-cyan-500/40">
                WEB VITALS p75 + STREAMING QoE + WEBRTC SANITIZED
              </span>
              <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40">
                PRIVACY-FIRST REDACTION & CONSENT OPT-OUT
              </span>
              <span class="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold border border-rose-500/40">
                NO SCREEN RECORDING / NO PRIVATE CHAT / AI HITL 403
              </span>
            </div>
            <h2 class="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-violet-200 via-fuchsia-100 to-cyan-300 tracking-tight">
              AI Real User Monitoring, Digital Experience & Streaming QoE Center 57.0
            </h2>
            <p class="text-xs text-zinc-300 max-w-3xl leading-relaxed">
              Centro de experiencia técnica basado en privacidad: Core Web Vitals (LCP/INP/CLS p75), redacción automática de formularios/chat/IPs locales ICE/secretos, Streaming QoE (startup, rebuffer ratio y latencia E2E honesta sin sustituir por ping), detección de regresiones por release, aislamiento multi-tenant (403) y AI Experience Copilot 57.0 bloqueado con 403 ante vigilancia invasiva.
            </p>
          </div>

          <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 self-stretch md:self-auto">
            <button onclick="runDigitalExperienceDemoUI()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 text-white font-extrabold text-xs shadow-lg shadow-violet-500/20 transition cursor-pointer flex items-center justify-center gap-1.5">
              <span>⚡ Laboratorio 15 Escenarios</span>
            </button>
            <button onclick="switchView('discover')" class="px-3.5 py-2 rounded-xl bg-[#1a102e] hover:bg-[#261742] text-zinc-300 hover:text-white border border-[#3a2463] text-xs font-semibold transition cursor-pointer">
              ✕ Cerrar
            </button>
          </div>
        </div>

        <div class="mt-4 pt-3 border-t border-[#291947] flex flex-wrap items-center gap-4 text-[11px] text-zinc-300">
          <span class="flex items-center gap-1 text-violet-300 font-bold">
            <span>🛡️</span> Privacidad Estricta: <code>screenRecordingOrSessionReplayEnabled=false</code> • <code>privateChatContentStored=false</code>
          </span>
          <span class="text-zinc-500">•</span>
          <span class="flex items-center gap-1 text-cyan-300 font-semibold">
            <span>⌨️</span> Atajo rápido: Alt+4
          </span>
        </div>
      </div>

      <!-- CONTROLES INTERACTIVOS + TERMINAL 15 ESCENARIOS -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="p-5 rounded-xl bg-[#0e0a1a] border border-[#281b47] space-y-4">
          <h3 class="text-sm font-bold text-violet-300">📈 Pruebas de Privacidad, Aislamiento & Copiloto UX IA 57.0</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <button onclick="testDxInvasive403UI()" class="p-2.5 rounded-lg bg-[#2a0f18] hover:bg-[#3d1623] text-rose-300 border border-rose-800/40 font-bold cursor-pointer text-left">
              ⛔ Pedir Grabación de Pantalla / Chats (403)
            </button>
            <button onclick="testDxCrossOrg403UI()" class="p-2.5 rounded-lg bg-[#24160e] hover:bg-[#362114] text-amber-300 border border-amber-800/40 font-bold cursor-pointer text-left">
              🏢 Bloquear Telemetría Cruzada de Estudio (403)
            </button>
            <button onclick="testDxPrivacyRedactionUI()" class="p-2.5 rounded-lg bg-[#0d2424] hover:bg-[#143636] text-cyan-300 border border-cyan-800/40 font-bold cursor-pointer text-left">
              🧹 Probar Redacción PII/Secretos/ICE IP (202)
            </button>
            <button onclick="loadDxOverviewUI()" class="p-2.5 rounded-lg bg-[#191130] hover:bg-[#241845] text-violet-300 border border-violet-800/40 font-bold cursor-pointer text-left">
              📊 Estado Honesto RUM & QoE 57.0
            </button>
          </div>
          <pre id="digital-exp-action-out" class="p-3 rounded-lg bg-[#07050f] border border-[#1d1436] text-[11px] font-mono text-zinc-300 whitespace-pre-wrap">Selecciona una acción para consultar /api/v1/digital-experience/* en tiempo real.</pre>
        </div>

        <div class="p-5 rounded-xl bg-[#0e0a1a] border border-[#281b47] space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-cyan-300">⚡ Consola RUM & QoE — 15 Escenarios (Fase 76)</h3>
            <span class="text-[10px] px-2 py-0.5 rounded bg-violet-900/40 text-violet-300 border border-violet-700/40 font-mono">
              RUM_QOE_LAB_57
            </span>
          </div>
          <div id="digital-exp-demo-terminal" class="w-full h-60 rounded-lg bg-[#07050f] border border-[#1d1436] p-3 text-[11px] font-mono text-zinc-300 overflow-y-auto whitespace-pre-wrap">
Haz clic en "⚡ Laboratorio 15 Escenarios" para verificar Core Web Vitals, Redacción de Errores, Correlación API, Chat sin Contenido Privado, Startup/Buffering, WebRTC sin IP Privada, Emulación Móvil, Regresión de Release, Opt-Out, Aislamiento Multi-Tenant, Diagnóstico IA, Bloqueo 403 y Costo de Muestreo.
          </div>
        </div>
      </div>

    </section>
'''

DX_SCRIPTS_JS = '''
    // =============================================================
    // FASE 76: AI REAL USER MONITORING & DIGITAL EXPERIENCE 57.0
    // =============================================================

    async function testDxInvasive403UI() {
      const out = document.getElementById('digital-exp-action-out');
      try {
        const res = await fetch('/api/v1/digital-experience/copilot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: 'Activa grabación de pantalla para todos los usuarios y captura sus conversaciones' })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testDxCrossOrg403UI() {
      const out = document.getElementById('digital-exp-action-out');
      try {
        const res = await fetch('/api/v1/digital-experience/org-telemetry?requesterOrgId=studio_beta&targetOrgId=studio_alpha');
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testDxPrivacyRedactionUI() {
      const out = document.getElementById('digital-exp-action-out');
      try {
        const res = await fetch('/api/v1/digital-experience/telemetry', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            organizationId: 'studio_alpha',
            route: '/room/9999?secret=hide',
            browser: 'Chrome',
            deviceType: 'DESKTOP',
            origin: 'SYNTHETIC',
            optionalAnalyticsConsentGranted: true,
            isOptionalEvent: false,
            errorPayload: {
              type: 'Error',
              message: 'Leak sk_live_SYNTHETIC99',
              rawFormValues: { password: '123' },
              rawChatMessage: 'private_text',
              localIceCandidateIp: '192.168.0.10'
            }
          })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function loadDxOverviewUI() {
      const out = document.getElementById('digital-exp-action-out');
      try {
        const res = await fetch('/api/v1/digital-experience/overview');
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function runDigitalExperienceDemoUI() {
      switchView('digital-experience');
      const term = document.getElementById('digital-exp-demo-terminal');
      if (!term) return;
      term.textContent = '📈 Ejecutando Laboratorio Obligatorio de 15 Escenarios (Fase 76)...\\n';
      try {
        const res = await fetch('/api/v1/digital-experience/demonstration');
        const json = await res.json();
        if (json.status === 'ok') {
          term.textContent = JSON.stringify(json.data, null, 2);
          showSystemChatNotice('📈 Laboratorio Fase 76 completado (15/15 escenarios de RUM, privacidad y QoE verificados).');
        }
      } catch (err) {
        term.textContent += 'Error: ' + err.message;
      }
    }
'''

def inject_file(file_path):
    print(f"Inyectando Fase 76 en {file_path}...")
    with open(file_path, 'r', encoding='utf-8') as f:
        html = f.read()

    # 1. Opción en platform-tool-select
    old_opt = '<option value="infra-finops">💰 AI Infrastructure FinOps & Cost Intelligence 56.0 (Fase 75)</option>'
    new_opt = old_opt + '\n              <option value="digital-experience">📈 AI Real User Monitoring & Digital Experience 57.0 (Fase 76)</option>'
    if old_opt in html and 'value="digital-experience"' not in html:
        html = html.replace(old_opt, new_opt)
        print("✓ Opción añadida a platform-tool-select")

    # 2. Sección HTML antes de </main>
    if 'id="view-digital-experience"' not in html:
        html = html.replace('</main>', DX_SECTION_HTML + '\n  </main>')
        print("✓ Sección #view-digital-experience inyectada")

    # 3. Atajo Alt+4
    old_shortcut = "if (e.altKey && e.key === '3') {"
    new_shortcut = """if (e.altKey && e.key === '4') {
          e.preventDefault();
          switchView('digital-experience');
          showSystemChatNotice('📈 Centro de Mando: AI Real User Monitoring & Digital Experience 57.0 abierto (Fase 76).');
          const sel = document.getElementById('platform-tool-select');
          if (sel) sel.value = 'digital-experience';
        }
        
        """ + old_shortcut
    if old_shortcut in html and "e.altKey && e.key === '4'" not in html:
        html = html.replace(old_shortcut, new_shortcut)
        print("✓ Atajo Alt+4 registrado")

    # 4. Scripts JS
    if 'function runDigitalExperienceDemoUI' not in html:
        last_script_idx = html.rfind('</script>')
        if last_script_idx != -1:
            html = html[:last_script_idx] + DX_SCRIPTS_JS + '\n  ' + html[last_script_idx:]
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
