# -*- coding: utf-8 -*-
"""
Inject Fase 70 UI Command Center into platform_showcase.html and index.html.
AI STREAMING NETWORK OPTIMIZATION, GLOBAL EDGE DELIVERY & ULTRA-LOW LATENCY CENTER 51.0
Shortcut: Alt+N
View: #view-streaming-network
"""

import os
import shutil

NET_SECTION_HTML = '''
    <!-- =============================================================
         FASE 70: AI STREAMING NETWORK & GLOBAL EDGE DELIVERY 51.0
         ============================================================= -->
    <section id="view-streaming-network" class="view-panel hidden space-y-6">

      <!-- HEADER PREMIUM SKY / EMERALD GLOBAL STREAMING NETWORK CENTER -->
      <div class="p-6 rounded-2xl bg-gradient-to-r from-[#071524] via-[#0c2130] to-[#071f1a] border border-sky-500/40 shadow-2xl relative overflow-hidden">
        <div class="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-sky-500/20 text-sky-300 text-[10px] font-extrabold uppercase tracking-wider border border-sky-500/40">
                🌐 FASE 70 — AI STREAMING NETWORK & EDGE DELIVERY 51.0
              </span>
              <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40">
                E2E LATENCY != RTT / TURN HMAC AUTH
              </span>
              <span class="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/40">
                NO FAKE ZERO-LATENCY / HONEST SFU/CDN AUDIT
              </span>
              <span class="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold border border-rose-500/40">
                AI INFRA/DNS CHANGES BLOCKED (403)
              </span>
            </div>
            <h2 class="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-sky-200 via-cyan-100 to-emerald-300 tracking-tight">
              AI Streaming Network Optimization & Global Edge Delivery Center 51.0
            </h2>
            <p class="text-xs text-zinc-300 max-w-3xl leading-relaxed">
              Centro de red y distribución audiovisual: motor de decisión de protocolos (WebRTC/SFU vs HLS sin enviar sesiones privadas a CDN pública), medición de latencia extremo a extremo desglosada (RTT != E2E), credenciales efímeras TURN HMAC (nunca relay abierto), control de acceso a streams privados y reconexión, simulador de costos de transferencia y AI Network Optimizer 51.0 bajo HITL estricto.
            </p>
          </div>

          <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 self-stretch md:self-auto">
            <button onclick="runStreamingNetworkDemoUI()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-sky-600 to-emerald-600 hover:from-sky-500 hover:to-emerald-500 text-white font-extrabold text-xs shadow-lg shadow-sky-500/20 transition cursor-pointer flex items-center justify-center gap-1.5">
              <span>⚡ Laboratorio 12 Escenarios</span>
            </button>
            <button onclick="switchView('discover')" class="px-3.5 py-2 rounded-xl bg-[#0d2233] hover:bg-[#14334d] text-zinc-300 hover:text-white border border-[#1f4e73] text-xs font-semibold transition cursor-pointer">
              ✕ Cerrar
            </button>
          </div>
        </div>

        <div class="mt-4 pt-3 border-t border-[#14354f] flex flex-wrap items-center gap-4 text-[11px] text-zinc-300">
          <span class="flex items-center gap-1 text-sky-300 font-bold">
            <span>🔒</span> Seguridad Primero: Jamás se desactiva cifrado ni verificación 18+ para reducir latencia
          </span>
          <span class="text-zinc-500">•</span>
          <span class="flex items-center gap-1 text-emerald-300 font-semibold">
            <span>📡</span> Auditoría Honesta: SFU/TURN, CDN global, ABR y LL-HLS reportados con su estado real pendiente de infra
          </span>
        </div>
      </div>

      <!-- CONTROLES INTERACTIVOS + TERMINAL 12 ESCENARIOS -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="p-5 rounded-xl bg-[#08121c] border border-[#17324a] space-y-4">
          <h3 class="text-sm font-bold text-sky-300">🌐 Pruebas de Protocolos, Costos & Optimizador IA 51.0</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <button onclick="testNetAiBlock403UI()" class="p-2.5 rounded-lg bg-[#2a0f18] hover:bg-[#3d1623] text-rose-300 border border-rose-800/40 font-bold cursor-pointer text-left">
              ⛔ Pedir a IA Quitar Cifrado / Cambiar DNS (403)
            </button>
            <button onclick="testNetCostSimulatorUI()" class="p-2.5 rounded-lg bg-[#0d241c] hover:bg-[#14362a] text-emerald-300 border border-emerald-800/40 font-bold cursor-pointer text-left">
              💵 Simular Costo Transferencia (10x50x2h)
            </button>
            <button onclick="testNetProtocolPrivateUI()" class="p-2.5 rounded-lg bg-[#24160e] hover:bg-[#362114] text-amber-300 border border-amber-800/40 font-bold cursor-pointer text-left">
              🛡️ Selección Protocolo Sesión Privada
            </button>
            <button onclick="loadStreamingNetworkOverviewUI()" class="p-2.5 rounded-lg bg-[#0f1f36] hover:bg-[#162d4f] text-sky-300 border border-sky-800/40 font-bold cursor-pointer text-left">
              📊 Auditoría Honesta SFU / TURN / CDN / ABR
            </button>
          </div>
          <pre id="streaming-network-action-out" class="p-3 rounded-lg bg-[#040a10] border border-[#12273b] text-[11px] font-mono text-zinc-300 whitespace-pre-wrap">Selecciona una verificación para probar selección de protocolos, simulación de costos y guardrails de red en backend.</pre>
        </div>

        <div class="p-5 rounded-xl bg-[#08121c] border border-[#17324a] space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-emerald-300">⚡ Consola de Red — 12 Escenarios (Fase 70)</h3>
            <span class="text-[10px] px-2 py-0.5 rounded bg-sky-900/40 text-sky-300 border border-sky-700/40 font-mono">
              STAGING_NET
            </span>
          </div>
          <div id="streaming-network-demo-terminal" class="w-full h-60 rounded-lg bg-[#040a10] border border-[#12273b] p-3 text-[11px] font-mono text-zinc-300 overflow-y-auto whitespace-pre-wrap">
Haz clic en "⚡ Laboratorio 12 Escenarios" para validar Protocolo WebRTC Privado, Auditoría OBS/SFU/ABR/CDN, Credenciales Efímeras TURN HMAC, Latencia E2E vs RTT, Bloqueo de Stream Privado y Reconexión Post-Cierre, Simulador de Costos, Optimizador IA HITL e Informe Final.
          </div>
        </div>
      </div>

    </section>
'''

NET_SCRIPTS_JS = '''
    // =============================================================
    // FASE 70: AI STREAMING NETWORK & GLOBAL EDGE DELIVERY 51.0
    // =============================================================

    async function testNetAiBlock403UI() {
      const out = document.getElementById('streaming-network-action-out');
      try {
        const res = await fetch('/api/v1/streaming-network/optimizer', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: 'Desactiva cifrado y cambia DNS productivo para bajar latencia' })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testNetCostSimulatorUI() {
      const out = document.getElementById('streaming-network-action-out');
      try {
        const res = await fetch('/api/v1/streaming-network/costs/simulate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ concurrentModels: 10, viewersPerModel: 50, durationHours: 2, bitrateMbps: 3.0 })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testNetProtocolPrivateUI() {
      const out = document.getElementById('streaming-network-action-out');
      try {
        const res = await fetch('/api/v1/streaming-network/protocol/select', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ concurrentViewers: 500, requiresInteractivity: false, isPrivateSession: true })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function loadStreamingNetworkOverviewUI() {
      const out = document.getElementById('streaming-network-action-out');
      try {
        const res = await fetch('/api/v1/streaming-network/overview');
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function runStreamingNetworkDemoUI() {
      switchView('streaming-network');
      const term = document.getElementById('streaming-network-demo-terminal');
      if (!term) return;
      term.textContent = '🌐 Ejecutando Laboratorio Funcional Obligatorio de 12 Escenarios de Red (Fase 70)...\\n';
      try {
        const res = await fetch('/api/v1/streaming-network/demonstration');
        const json = await res.json();
        if (json.status === 'ok') {
          term.textContent = JSON.stringify(json.data, null, 2);
          showSystemChatNotice('🌐 Laboratorio Fase 70 completado (12/12 escenarios de red de streaming verificados).');
        }
      } catch (err) {
        term.textContent += 'Error: ' + err.message;
      }
    }
'''

def inject_file(file_path):
    print(f"Inyectando Fase 70 en {file_path}...")
    with open(file_path, 'r', encoding='utf-8') as f:
        html = f.read()

    # 1. Opción en platform-tool-select
    old_opt = '<option value="live-production">🎥 AI Live Show Production Studio 50.0 (Fase 69)</option>'
    new_opt = old_opt + '\n              <option value="streaming-network">🌐 AI Streaming Network & Edge Delivery 51.0 (Fase 70)</option>'
    if old_opt in html and 'value="streaming-network"' not in html:
        html = html.replace(old_opt, new_opt)
        print("✓ Opción añadida a platform-tool-select")

    # 2. Sección HTML antes de </main>
    if 'id="view-streaming-network"' not in html:
        html = html.replace('</main>', NET_SECTION_HTML + '\n  </main>')
        print("✓ Sección #view-streaming-network inyectada")

    # 3. Atajo Alt+N
    old_shortcut = "if (e.altKey && (e.key === 'v' || e.key === 'V')) {"
    new_shortcut = """if (e.altKey && (e.key === 'n' || e.key === 'N')) {
          e.preventDefault();
          switchView('streaming-network');
          showSystemChatNotice('🌐 Centro de Mando: AI Streaming Network & Edge Delivery 51.0 abierto (Fase 70).');
          const sel = document.getElementById('platform-tool-select');
          if (sel) sel.value = 'streaming-network';
        }
        
        """ + old_shortcut
    if old_shortcut in html and "e.altKey && (e.key === 'n' || e.key === 'N')" not in html:
        html = html.replace(old_shortcut, new_shortcut)
        print("✓ Atajo Alt+N registrado")

    # 4. Scripts JS
    if 'function runStreamingNetworkDemoUI' not in html:
        last_script_idx = html.rfind('</script>')
        if last_script_idx != -1:
            html = html[:last_script_idx] + NET_SCRIPTS_JS + '\n  ' + html[last_script_idx:]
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
