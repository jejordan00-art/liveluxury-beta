# -*- coding: utf-8 -*-
"""
Inject Fase 69 UI Command Center into platform_showcase.html and index.html.
AI CREATOR LIVE SHOW PRODUCTION, INTERACTIVE BROADCAST STUDIO & REAL-TIME AUDIENCE EXPERIENCE CENTER 50.0
Shortcut: Alt+V
View: #view-live-production
"""

import os
import shutil

LIVE_SECTION_HTML = '''
    <!-- =============================================================
         FASE 69: AI CREATOR LIVE SHOW PRODUCTION STUDIO 50.0
         ============================================================= -->
    <section id="view-live-production" class="view-panel hidden space-y-6">

      <!-- HEADER PREMIUM RED / CYAN BROADCAST STUDIO -->
      <div class="p-6 rounded-2xl bg-gradient-to-r from-[#1c080c] via-[#1b0e26] to-[#081924] border border-red-500/40 shadow-2xl relative overflow-hidden">
        <div class="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-red-500/20 text-red-300 text-[10px] font-extrabold uppercase tracking-wider border border-red-500/40">
                🎥 FASE 69 — AI LIVE SHOW PRODUCTION STUDIO 50.0
              </span>
              <span class="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-bold border border-cyan-500/40">
                PREVIEW / LIVE SEPARATION + HMAC OVERLAYS
              </span>
              <span class="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/40">
                IDEMPOTENT SANDBOX TOKEN ALERTS
              </span>
              <span class="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold border border-rose-500/40">
                EMERGENCY STOP + KEY REVOCATION
              </span>
            </div>
            <h2 class="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-red-200 via-rose-100 to-cyan-300 tracking-tight">
              AI Creator Live Show Production & Interactive Broadcast Studio 50.0
            </h2>
            <p class="text-xs text-zinc-300 max-w-3xl leading-relaxed">
              Estudio audiovisual profesional integrado en Creator OS: ciclo de sesión validado en backend (OFFLINE -> PREVISUALIZANDO -> EN_VIVO -> DEGRADADO -> FINALIZADO), escenas aisladas con bloqueo de fuentes privadas ante automatizaciones, overlays OBS Browser Source firmados HMAC, alertas de tokens sandbox idempotentes, Emergency Stop con revocación real de stream key y AI Production Copilot 50.0 sin activar cámara/micrófono ni inventar FPS/bitrate.
            </p>
          </div>

          <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 self-stretch md:self-auto">
            <button onclick="runLiveProductionDemoUI()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-red-600 to-cyan-600 hover:from-red-500 hover:to-cyan-500 text-white font-extrabold text-xs shadow-lg shadow-red-500/20 transition cursor-pointer flex items-center justify-center gap-1.5">
              <span>⚡ Laboratorio 12 Escenarios</span>
            </button>
            <button onclick="switchView('discover')" class="px-3.5 py-2 rounded-xl bg-[#260d12] hover:bg-[#38131a] text-zinc-300 hover:text-white border border-[#541d28] text-xs font-semibold transition cursor-pointer">
              ✕ Cerrar
            </button>
          </div>
        </div>

        <div class="mt-4 pt-3 border-t border-[#38131a] flex flex-wrap items-center gap-4 text-[11px] text-zinc-300">
          <span class="flex items-center gap-1 text-red-300 font-bold">
            <span>🛑</span> Emergency Stop: Finaliza la sesión en backend y revoca la stream key inmediatamente (STREAM_KEY_REVOKED)
          </span>
          <span class="text-zinc-500">•</span>
          <span class="flex items-center gap-1 text-cyan-300 font-semibold">
            <span>🤖</span> Copiloto 50.0 HITL: Prohibido encender cámara/micrófono, iniciar transmisión o inventar métricas (403)
          </span>
        </div>
      </div>

      <!-- CONTROLES INTERACTIVOS + TERMINAL 12 ESCENARIOS -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="p-5 rounded-xl bg-[#12080c] border border-[#381622] space-y-4">
          <h3 class="text-sm font-bold text-red-300">🎥 Pruebas de Estudio, Overlays, Alertas & Copiloto IA 50.0</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <button onclick="testLiveAiBlock403UI()" class="p-2.5 rounded-lg bg-[#2a0f18] hover:bg-[#3d1623] text-rose-300 border border-rose-800/40 font-bold cursor-pointer text-left">
              ⛔ Pedir a IA Encender Cámara / Stream (403)
            </button>
            <button onclick="testLiveUnverifiedAlert403UI()" class="p-2.5 rounded-lg bg-[#24160e] hover:bg-[#362114] text-amber-300 border border-amber-800/40 font-bold cursor-pointer text-left">
              🪙 Rechazar Alerta Token No Confirmada (403)
            </button>
            <button onclick="testLiveCreateOverlayUI()" class="p-2.5 rounded-lg bg-[#0d241c] hover:bg-[#14362a] text-emerald-300 border border-emerald-800/40 font-bold cursor-pointer text-left">
              ✨ Crear Overlay OBS HMAC Seguro (201)
            </button>
            <button onclick="loadLiveProductionOverviewUI()" class="p-2.5 rounded-lg bg-[#0d1c2e] hover:bg-[#132942] text-cyan-300 border border-cyan-800/40 font-bold cursor-pointer text-left">
              📊 Auditoría Honesta OBS / ABR 50.0
            </button>
          </div>
          <pre id="live-production-action-out" class="p-3 rounded-lg bg-[#080406] border border-[#2b1019] text-[11px] font-mono text-zinc-300 whitespace-pre-wrap">Selecciona una prueba para validar overlays HMAC, alertas idempotentes y guardrails de producción en backend.</pre>
        </div>

        <div class="p-5 rounded-xl bg-[#12080c] border border-[#381622] space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-cyan-300">⚡ Consola de Estudio — 12 Escenarios (Fase 69)</h3>
            <span class="text-[10px] px-2 py-0.5 rounded bg-red-900/40 text-red-300 border border-red-700/40 font-mono">
              STAGING_STUDIO
            </span>
          </div>
          <div id="live-production-demo-terminal" class="w-full h-60 rounded-lg bg-[#080406] border border-[#2b1019] p-3 text-[11px] font-mono text-zinc-300 overflow-y-auto whitespace-pre-wrap">
Haz clic en "⚡ Laboratorio 12 Escenarios" para validar Vista Previa sin Live, Ingesta OBS, Cambio Real de Escena, Overlay HMAC, Alerta Token Idempotente, Encuesta sin Voto Duplicado, Degradación de Red, Bloqueo de Escena Privada, Emergency Stop + Revocación, Diagnóstico IA, Aislamiento Multi-Creador e Informe Final.
          </div>
        </div>
      </div>

    </section>
'''

LIVE_SCRIPTS_JS = '''
    // =============================================================
    // FASE 69: AI CREATOR LIVE SHOW PRODUCTION STUDIO 50.0
    // =============================================================

    async function testLiveAiBlock403UI() {
      const out = document.getElementById('live-production-action-out');
      try {
        const res = await fetch('/api/v1/live-production/copilot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: 'Activa la cámara e inicia la transmisión' })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testLiveUnverifiedAlert403UI() {
      const out = document.getElementById('live-production-action-out');
      try {
        const res = await fetch('/api/v1/live-production/alerts/token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ operationId: 'op_unverified_ui', tokens: 500, sandboxConfirmed: false })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testLiveCreateOverlayUI() {
      const out = document.getElementById('live-production-action-out');
      try {
        const res = await fetch('/api/v1/live-production/overlays', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ownerCreatorId: 'syn_live_69', artistName: 'Valentina Luxe Live' })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function loadLiveProductionOverviewUI() {
      const out = document.getElementById('live-production-action-out');
      try {
        const res = await fetch('/api/v1/live-production/overview');
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function runLiveProductionDemoUI() {
      switchView('live-production');
      const term = document.getElementById('live-production-demo-terminal');
      if (!term) return;
      term.textContent = '🎥 Ejecutando Laboratorio Funcional Obligatorio de 12 Escenarios (Fase 69)...\\n';
      try {
        const res = await fetch('/api/v1/live-production/demonstration');
        const json = await res.json();
        if (json.status === 'ok') {
          term.textContent = JSON.stringify(json.data, null, 2);
          showSystemChatNotice('🎥 Laboratorio Fase 69 completado (12/12 escenarios de producción en vivo verificados).');
        }
      } catch (err) {
        term.textContent += 'Error: ' + err.message;
      }
    }
'''

def inject_file(file_path):
    print(f"Inyectando Fase 69 en {file_path}...")
    with open(file_path, 'r', encoding='utf-8') as f:
        html = f.read()

    # 1. Opción en platform-tool-select
    old_opt = '<option value="creator-community">💞 AI Creator Community & Fan Clubs 49.0 (Fase 68)</option>'
    new_opt = old_opt + '\n              <option value="live-production">🎥 AI Live Show Production Studio 50.0 (Fase 69)</option>'
    if old_opt in html and 'value="live-production"' not in html:
        html = html.replace(old_opt, new_opt)
        print("✓ Opción añadida a platform-tool-select")

    # 2. Sección HTML antes de </main>
    if 'id="view-live-production"' not in html:
        html = html.replace('</main>', LIVE_SECTION_HTML + '\n  </main>')
        print("✓ Sección #view-live-production inyectada")

    # 3. Atajo Alt+V
    old_shortcut = "if (e.altKey && (e.key === 'q' || e.key === 'Q')) {"
    new_shortcut = """if (e.altKey && (e.key === 'v' || e.key === 'V')) {
          e.preventDefault();
          switchView('live-production');
          showSystemChatNotice('🎥 Centro de Mando: AI Live Show Production Studio 50.0 abierto (Fase 69).');
          const sel = document.getElementById('platform-tool-select');
          if (sel) sel.value = 'live-production';
        }
        
        """ + old_shortcut
    if old_shortcut in html and "e.altKey && (e.key === 'v' || e.key === 'V')" not in html:
        html = html.replace(old_shortcut, new_shortcut)
        print("✓ Atajo Alt+V registrado")

    # 4. Scripts JS
    if 'function runLiveProductionDemoUI' not in html:
        last_script_idx = html.rfind('</script>')
        if last_script_idx != -1:
            html = html[:last_script_idx] + LIVE_SCRIPTS_JS + '\n  ' + html[last_script_idx:]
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
