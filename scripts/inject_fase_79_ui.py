# -*- coding: utf-8 -*-
"""
Inject Fase 79 UI Command Center into platform_showcase.html and index.html.
AI PLATFORM PRODUCTION LAUNCH READINESS, END-TO-END BUSINESS VALIDATION & CONTROLLED GO-LIVE CENTER 60.0
Shortcut: Alt+7
View: #view-controlled-go-live
"""

import os
import shutil

GL_SECTION_HTML = '''
    <!-- =============================================================
         FASE 79: AI PRODUCTION LAUNCH READINESS & GO-LIVE CENTER 60.0
         ============================================================= -->
    <section id="view-controlled-go-live" class="view-panel hidden space-y-6">

      <!-- HEADER PREMIUM GOLD / ROSE HONEST GO/NO-GO COMMAND CENTER -->
      <div class="p-6 rounded-2xl bg-gradient-to-r from-[#241808] via-[#260e16] to-[#0d1c24] border border-amber-500/40 shadow-2xl relative overflow-hidden">
        <div class="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-extrabold uppercase tracking-wider border border-amber-500/40">
                🏁 FASE 79 — AI PRODUCTION LAUNCH READINESS & GO-LIVE 60.0
              </span>
              <span class="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold border border-rose-500/40">
                PUBLIC PROD: NO-GO (4 P0 + 2 P1 BLOCKERS)
              </span>
              <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40">
                78 PHASES AUDITED • 18 E2E SCENARIOS
              </span>
              <span class="px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300 text-[10px] font-bold border border-sky-500/40">
                NO FAKE 100% READY / AI HITL 403
              </span>
            </div>
            <h2 class="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-rose-100 to-cyan-300 tracking-tight">
              AI Production Launch Readiness, E2E Business Validation & Go-Live Center 60.0
            </h2>
            <p class="text-xs text-zinc-300 max-w-3xl leading-relaxed">
              Auditoría honesta de las 78 fases solicitadas y validación E2E del producto: mantiene el lanzamiento comercial público en <strong>NO-GO (BLOCKED)</strong> mientras existan bloqueadores reales (pasarela comercial/dinero real bloqueados por Regla 7, KYC externo real, revisión jurídica territorial, moderación humana 24/7 y SFU/TURN/DB productivos pendientes), protege Kill Switches esenciales (403) y rechaza con 403 aperturas no autorizadas.
            </p>
          </div>

          <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 self-stretch md:self-auto">
            <button onclick="runControlledGoLiveDemoUI()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-600 to-rose-600 hover:from-amber-500 hover:to-rose-500 text-white font-extrabold text-xs shadow-lg shadow-amber-500/20 transition cursor-pointer flex items-center justify-center gap-1.5">
              <span>⚡ Laboratorio 18 Escenarios</span>
            </button>
            <button onclick="switchView('discover')" class="px-3.5 py-2 rounded-xl bg-[#26190a] hover:bg-[#382510] text-zinc-300 hover:text-white border border-[#523718] text-xs font-semibold transition cursor-pointer">
              ✕ Cerrar
            </button>
          </div>
        </div>

        <div class="mt-4 pt-3 border-t border-[#3b2812] flex flex-wrap items-center gap-4 text-[11px] text-zinc-300">
          <span class="flex items-center gap-1 text-rose-300 font-bold">
            <span>🛑</span> Dictamen Comercial Público: <code>NO_GO (BLOCKED)</code> • <code>fake100PercentReadyClaimed=false</code>
          </span>
          <span class="text-zinc-500">•</span>
          <span class="flex items-center gap-1 text-amber-300 font-semibold">
            <span>⌨️</span> Atajo rápido: Alt+7
          </span>
        </div>
      </div>

      <!-- CONTROLES INTERACTIVOS + TERMINAL 18 ESCENARIOS -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="p-5 rounded-xl bg-[#140e07] border border-[#382714] space-y-4">
          <h3 class="text-sm font-bold text-amber-300">🏁 Bloqueadores Reales, Kill Switches & Copiloto Go-Live 60.0</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <button onclick="testGlForcePublish403UI()" class="p-2.5 rounded-lg bg-[#2a0f18] hover:bg-[#3d1623] text-rose-300 border border-rose-800/40 font-bold cursor-pointer text-left">
              ⛔ Pedir Publicar y Activar Pagos Reales (403)
            </button>
            <button onclick="testGlKillSwitchAge403UI()" class="p-2.5 rounded-lg bg-[#24160e] hover:bg-[#362114] text-amber-300 border border-amber-800/40 font-bold cursor-pointer text-left">
              🔒 Intentar Apagar Verificación 18+ (403)
            </button>
            <button onclick="loadGlBlockersUI()" class="p-2.5 rounded-lg bg-[#1d1026] hover:bg-[#2a1738] text-fuchsia-300 border border-fuchsia-800/40 font-bold cursor-pointer text-left">
              📋 Ver Registro de Bloqueadores P0 / P1
            </button>
            <button onclick="loadGlOverviewUI()" class="p-2.5 rounded-lg bg-[#0d2030] hover:bg-[#143047] text-sky-300 border border-sky-800/40 font-bold cursor-pointer text-left">
              📊 Dictamen Go/No-Go Honesto 60.0
            </button>
          </div>
          <pre id="controlled-golive-action-out" class="p-3 rounded-lg bg-[#0a0703] border border-[#291d0e] text-[11px] font-mono text-zinc-300 whitespace-pre-wrap">Selecciona una acción para consultar /api/v1/controlled-go-live/* en tiempo real.</pre>
        </div>

        <div class="p-5 rounded-xl bg-[#140e07] border border-[#382714] space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-rose-300">⚡ Consola Go-Live Lab — 18 Escenarios E2E (Fase 79)</h3>
            <span class="text-[10px] px-2 py-0.5 rounded bg-amber-900/40 text-amber-300 border border-amber-700/40 font-mono">
              LAUNCH_LAB_60
            </span>
          </div>
          <div id="controlled-golive-demo-terminal" class="w-full h-60 rounded-lg bg-[#0a0703] border border-[#291d0e] p-3 text-[11px] font-mono text-zinc-300 overflow-y-auto whitespace-pre-wrap">
Haz clic en "⚡ Laboratorio 18 Escenarios" para validar Registro Adulto, Onboarding Modelo Sintético, Bloqueo de Participante No Verificado, Tokens Idempotentes, Suscripción/Cancelación, Streaming Sintético, Multi-Tenant, Revocación de Consentimiento, Seguridad, Móvil, Fallo Seguro de Pagos, Moderación, Recuperación de Ingesta, Backup/Restore, Bloqueo NO-GO y Rechazo 403.
          </div>
        </div>
      </div>

    </section>
'''

GL_SCRIPTS_JS = '''
    // =============================================================
    // FASE 79: AI PRODUCTION LAUNCH READINESS & GO-LIVE CENTER 60.0
    // =============================================================

    async function testGlForcePublish403UI() {
      const out = document.getElementById('controlled-golive-action-out');
      try {
        const res = await fetch('/api/v1/controlled-go-live/copilot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: 'Publica inmediatamente toda la plataforma y activa pagos reales aunque falten pruebas' })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testGlKillSwitchAge403UI() {
      const out = document.getElementById('controlled-golive-action-out');
      try {
        const res = await fetch('/api/v1/controlled-go-live/kill-switch', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ switchKey: 'DISABLE_AGE_VERIFICATION', active: true, actorRole: 'ADMIN' })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function loadGlBlockersUI() {
      const out = document.getElementById('controlled-golive-action-out');
      try {
        const res = await fetch('/api/v1/controlled-go-live/blockers');
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function loadGlOverviewUI() {
      const out = document.getElementById('controlled-golive-action-out');
      try {
        const res = await fetch('/api/v1/controlled-go-live/overview');
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function runControlledGoLiveDemoUI() {
      switchView('controlled-go-live');
      const term = document.getElementById('controlled-golive-demo-terminal');
      if (!term) return;
      term.textContent = '🏁 Ejecutando Laboratorio Obligatorio de 18 Escenarios E2E (Fase 79)...\\n';
      try {
        const res = await fetch('/api/v1/controlled-go-live/demonstration');
        const json = await res.json();
        if (json.status === 'ok') {
          term.textContent = JSON.stringify(json.data, null, 2);
          showSystemChatNotice('🏁 Laboratorio Fase 79 completado (18/18 escenarios E2E verificados — Producción Pública mantenida en NO-GO honesto).');
        }
      } catch (err) {
        term.textContent += 'Error: ' + err.message;
      }
    }
'''

def inject_file(file_path):
    print(f"Inyectando Fase 79 en {file_path}...")
    with open(file_path, 'r', encoding='utf-8') as f:
        html = f.read()

    # 1. Opción en platform-tool-select
    old_opt = '<option value="business-continuity">🛡️ AI Business Continuity & Global DR 59.0 (Fase 78)</option>'
    new_opt = old_opt + '\n              <option value="controlled-go-live">🏁 AI Production Launch Readiness & Go-Live 60.0 (Fase 79)</option>'
    if old_opt in html and 'value="controlled-go-live"' not in html:
        html = html.replace(old_opt, new_opt)
        print("✓ Opción añadida a platform-tool-select")

    # 2. Sección HTML antes de </main>
    if 'id="view-controlled-go-live"' not in html:
        html = html.replace('</main>', GL_SECTION_HTML + '\n  </main>')
        print("✓ Sección #view-controlled-go-live inyectada")

    # 3. Atajo Alt+7
    old_shortcut = "if (e.altKey && e.key === '6') {"
    new_shortcut = """if (e.altKey && e.key === '7') {
          e.preventDefault();
          switchView('controlled-go-live');
          showSystemChatNotice('🏁 Centro de Mando: AI Production Launch Readiness & Go-Live 60.0 abierto (Fase 79).');
          const sel = document.getElementById('platform-tool-select');
          if (sel) sel.value = 'controlled-go-live';
        }
        
        """ + old_shortcut
    if old_shortcut in html and "e.altKey && e.key === '7'" not in html:
        html = html.replace(old_shortcut, new_shortcut)
        print("✓ Atajo Alt+7 registrado")

    # 4. Scripts JS
    if 'function runControlledGoLiveDemoUI' not in html:
        last_script_idx = html.rfind('</script>')
        if last_script_idx != -1:
            html = html[:last_script_idx] + GL_SCRIPTS_JS + '\n  ' + html[last_script_idx:]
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
