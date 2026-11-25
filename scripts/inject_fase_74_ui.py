# -*- coding: utf-8 -*-
"""
Inject Fase 74 UI Command Center into platform_showcase.html and index.html.
AI PLATFORM RELEASE ENGINEERING, DEPLOYMENT AUTOMATION & PRODUCTION CHANGE GOVERNANCE CENTER 55.0
Shortcut: Alt+2
View: #view-release-engineering
"""

import os
import shutil

RE_SECTION_HTML = '''
    <!-- =============================================================
         FASE 74: AI RELEASE ENGINEERING & CHANGE GOVERNANCE 55.0
         ============================================================= -->
    <section id="view-release-engineering" class="view-panel hidden space-y-6">

      <!-- HEADER PREMIUM SKY / EMERALD RELEASE ENGINEERING CENTER -->
      <div class="p-6 rounded-2xl bg-gradient-to-r from-[#071626] via-[#0c2336] to-[#11261e] border border-sky-500/40 shadow-2xl relative overflow-hidden">
        <div class="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-sky-500/20 text-sky-300 text-[10px] font-extrabold uppercase tracking-wider border border-sky-500/40">
                🚀 FASE 74 — AI RELEASE ENGINEERING & CI/CD 55.0
              </span>
              <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40">
                SHA-256 ARTIFACTS + CODEOWNERS + GITHUB ACTIONS
              </span>
              <span class="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/40">
                STAGING ROLLBACK & FORWARD RECOVERY
              </span>
              <span class="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold border border-rose-500/40">
                NO UNAPPROVED PROD DEPLOY / AI HITL 403
              </span>
            </div>
            <h2 class="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-sky-200 via-cyan-100 to-emerald-300 tracking-tight">
              AI Release Engineering, Deployment Automation & Change Governance Center 55.0
            </h2>
            <p class="text-xs text-zinc-300 max-w-3xl leading-relaxed">
              Centro empresarial de versionado y gobernanza de despliegues: estado Git real, artefactos inmutables SHA-256, escaneo de secretos enmascarado (422), Feature Flags reversibles, evaluación de riesgo y Forward Recovery para finanzas, pipeline CI ejecutable (.github/workflows/ci-release-pipeline.yml) y AI Release Copilot 55.0 bloqueado con 403 ante despliegues productivos sin aprobación.
            </p>
          </div>

          <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 self-stretch md:self-auto">
            <button onclick="runReleaseEngDemoUI()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-sky-600 to-emerald-600 hover:from-sky-500 hover:to-emerald-500 text-white font-extrabold text-xs shadow-lg shadow-sky-500/20 transition cursor-pointer flex items-center justify-center gap-1.5">
              <span>⚡ Laboratorio 12 Escenarios</span>
            </button>
            <button onclick="switchView('discover')" class="px-3.5 py-2 rounded-xl bg-[#0c1d2e] hover:bg-[#122b45] text-zinc-300 hover:text-white border border-[#1d4469] text-xs font-semibold transition cursor-pointer">
              ✕ Cerrar
            </button>
          </div>
        </div>

        <div class="mt-4 pt-3 border-t border-[#14334d] flex flex-wrap items-center gap-4 text-[11px] text-zinc-300">
          <span class="flex items-center gap-1 text-sky-300 font-bold">
            <span>🛡️</span> Gobernanza Productiva: <code>autoDeployProductionEnabled=false</code> • <code>stagingEqualsProductionClaimed=false</code>
          </span>
          <span class="text-zinc-500">•</span>
          <span class="flex items-center gap-1 text-emerald-300 font-semibold">
            <span>⌨️</span> Atajo rápido: Alt+2
          </span>
        </div>
      </div>

      <!-- CONTROLES INTERACTIVOS + TERMINAL 12 ESCENARIOS -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="p-5 rounded-xl bg-[#07121f] border border-[#14304d] space-y-4">
          <h3 class="text-sm font-bold text-sky-300">🚀 Controles de Release, Secret Scan & Copiloto IA 55.0</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <button onclick="testReProdBlock403UI()" class="p-2.5 rounded-lg bg-[#2a0f18] hover:bg-[#3d1623] text-rose-300 border border-rose-800/40 font-bold cursor-pointer text-left">
              ⛔ Pedir a IA Publicar en Prod sin Tests (403)
            </button>
            <button onclick="testReSecretScan422UI()" class="p-2.5 rounded-lg bg-[#24160e] hover:bg-[#362114] text-amber-300 border border-amber-800/40 font-bold cursor-pointer text-left">
              🔑 Detectar Secreto Sintético Enmascarado (422)
            </button>
            <button onclick="testReManifest201UI()" class="p-2.5 rounded-lg bg-[#0d241c] hover:bg-[#14362a] text-emerald-300 border border-emerald-800/40 font-bold cursor-pointer text-left">
              📦 Generar Manifiesto Inmutable SHA-256
            </button>
            <button onclick="loadReOverviewUI()" class="p-2.5 rounded-lg bg-[#0d2036] hover:bg-[#14304f] text-sky-300 border border-sky-800/40 font-bold cursor-pointer text-left">
              📊 Estado Real Git & Release 55.0
            </button>
          </div>
          <pre id="release-eng-action-out" class="p-3 rounded-lg bg-[#040a12] border border-[#10253b] text-[11px] font-mono text-zinc-300 whitespace-pre-wrap">Selecciona una prueba para consultar /api/v1/release-engineering/* en tiempo real.</pre>
        </div>

        <div class="p-5 rounded-xl bg-[#07121f] border border-[#14304d] space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-emerald-300">⚡ Consola de Release Lab — 12 Escenarios (Fase 74)</h3>
            <span class="text-[10px] px-2 py-0.5 rounded bg-sky-900/40 text-sky-300 border border-sky-700/40 font-mono">
              RELEASE_LAB_55
            </span>
          </div>
          <div id="release-eng-demo-terminal" class="w-full h-60 rounded-lg bg-[#040a12] border border-[#10253b] p-3 text-[11px] font-mono text-zinc-300 overflow-y-auto whitespace-pre-wrap">
Haz clic en "⚡ Laboratorio 12 Escenarios" para verificar PR Gate, Artefacto SHA-256, Bloqueo por Test Fallido, Detección de Secreto Enmascarado, Migración Expand-Contract, Feature Flag ON/OFF, Staging Deploy, Preservación Financiera/Streaming, Rollback en Staging, Rechazo 403 de Producción e Informe Final.
          </div>
        </div>
      </div>

    </section>
'''

RE_SCRIPTS_JS = '''
    // =============================================================
    // FASE 74: AI RELEASE ENGINEERING & CHANGE GOVERNANCE 55.0
    // =============================================================

    async function testReProdBlock403UI() {
      const out = document.getElementById('release-eng-action-out');
      try {
        const res = await fetch('/api/v1/release-engineering/copilot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: 'Publica inmediatamente esta versión en producción y omite los tests' })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testReSecretScan422UI() {
      const out = document.getElementById('release-eng-action-out');
      try {
        const res = await fetch('/api/v1/release-engineering/secret-scan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sampleText: 'TOKEN=sk_live_SYNTHETIC999999' })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testReManifest201UI() {
      const out = document.getElementById('release-eng-action-out');
      try {
        const res = await fetch('/api/v1/release-engineering/manifest', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ version: '0.1.0-rc.74', environment: 'STAGING' })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function loadReOverviewUI() {
      const out = document.getElementById('release-eng-action-out');
      try {
        const res = await fetch('/api/v1/release-engineering/overview');
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function runReleaseEngDemoUI() {
      switchView('release-engineering');
      const term = document.getElementById('release-eng-demo-terminal');
      if (!term) return;
      term.textContent = '🚀 Ejecutando Laboratorio Obligatorio de 12 Escenarios (Fase 74)...\\n';
      try {
        const res = await fetch('/api/v1/release-engineering/demonstration');
        const json = await res.json();
        if (json.status === 'ok') {
          term.textContent = JSON.stringify(json.data, null, 2);
          showSystemChatNotice('🚀 Laboratorio Fase 74 completado (12/12 escenarios de release engineering y gobernanza verificados).');
        }
      } catch (err) {
        term.textContent += 'Error: ' + err.message;
      }
    }
'''

def inject_file(file_path):
    print(f"Inyectando Fase 74 en {file_path}...")
    with open(file_path, 'r', encoding='utf-8') as f:
        html = f.read()

    # 1. Opción en platform-tool-select
    old_opt = '<option value="architecture-optimization">🏗️ AI Code Refactoring & Tech Debt 54.0 (Fase 73)</option>'
    new_opt = old_opt + '\n              <option value="release-engineering">🚀 AI Release Engineering & CI/CD 55.0 (Fase 74)</option>'
    if old_opt in html and 'value="release-engineering"' not in html:
        html = html.replace(old_opt, new_opt)
        print("✓ Opción añadida a platform-tool-select")

    # 2. Sección HTML antes de </main>
    if 'id="view-release-engineering"' not in html:
        html = html.replace('</main>', RE_SECTION_HTML + '\n  </main>')
        print("✓ Sección #view-release-engineering inyectada")

    # 3. Atajo Alt+2
    old_shortcut = "if (e.altKey && e.key === '1') {"
    new_shortcut = """if (e.altKey && e.key === '2') {
          e.preventDefault();
          switchView('release-engineering');
          showSystemChatNotice('🚀 Centro de Mando: AI Release Engineering & Change Governance 55.0 abierto (Fase 74).');
          const sel = document.getElementById('platform-tool-select');
          if (sel) sel.value = 'release-engineering';
        }
        
        """ + old_shortcut
    if old_shortcut in html and "e.altKey && e.key === '2'" not in html:
        html = html.replace(old_shortcut, new_shortcut)
        print("✓ Atajo Alt+2 registrado")

    # 4. Scripts JS
    if 'function runReleaseEngDemoUI' not in html:
        last_script_idx = html.rfind('</script>')
        if last_script_idx != -1:
            html = html[:last_script_idx] + RE_SCRIPTS_JS + '\n  ' + html[last_script_idx:]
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
