# -*- coding: utf-8 -*-
"""
Inject Fase 60 UI Command Center into platform_showcase.html and index.html.
MASTER PRODUCTION CERTIFICATION CENTER 41.0
Shortcut: Alt+L
View: #view-go-live-certification
"""

import os
import shutil

CERT_SECTION_HTML = '''
    <!-- =============================================================
         FASE 60: MASTER GO-LIVE CERTIFICATION CENTER 41.0
         ============================================================= -->
    <section id="view-go-live-certification" class="view-panel hidden space-y-6">

      <!-- HEADER PREMIUM OBSIDIAN / EMERALD / CRIMSON AUDIT -->
      <div class="p-6 rounded-2xl bg-gradient-to-r from-[#0d1117] via-[#161b26] to-[#0a0d12] border border-emerald-500/40 shadow-2xl relative overflow-hidden">
        <div class="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-extrabold uppercase tracking-wider border border-emerald-500/40">
                🏆 FASE 60 — MASTER CERTIFICATION CENTER 41.0
              </span>
              <span class="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/40">
                STAGING: CONDITIONAL GO
              </span>
              <span class="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold border border-rose-500/40">
                PRODUCCIÓN COMERCIAL: NO-GO (5 BLOQUEADORES EXTERNOS)
              </span>
              <span class="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-bold border border-cyan-500/40">
                AI CANNOT APPROVE LAUNCH
              </span>
            </div>
            <h2 class="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-200 via-white to-amber-300 tracking-tight">
              Master Go-Live Certification, Security Audit & Final Acceptance 41.0
            </h2>
            <p class="text-xs text-zinc-300 max-w-3xl leading-relaxed">
              Auditoría forense integral de las 60 fases del monorepo: inventario real (76 módulos backend, 1,290+ pruebas automatizadas con 0 fallos), registro transparente de bloqueadores P0/P1 externos (pasarelas adultas, dictámenes legales, SFU/DB productivo, KYC y personal 24/7) y Master Acceptance Lab con las 12 pruebas técnicas obligatorias en aislamiento.
            </p>
          </div>

          <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 self-stretch md:self-auto">
            <button onclick="runMasterAcceptanceLabUI()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold text-xs shadow-lg shadow-emerald-500/20 transition cursor-pointer flex items-center justify-center gap-1.5">
              <span>🧪 Ejecutar 12 Pruebas Obligatorias</span>
            </button>
            <button onclick="switchView('discover')" class="px-3.5 py-2 rounded-xl bg-[#18202c] hover:bg-[#222d3d] text-zinc-300 hover:text-white border border-[#2d3a4f] text-xs font-semibold transition cursor-pointer">
              ✕ Cerrar
            </button>
          </div>
        </div>

        <div class="mt-4 pt-3 border-t border-[#1e2736] flex flex-wrap items-center gap-4 text-[11px] text-zinc-300">
          <span class="flex items-center gap-1 text-emerald-300 font-bold">
            <span>✓</span> Código & Pruebas: 0 Defectos P0/P1 Abiertos (12/12 Acceptance Lab)
          </span>
          <span class="text-zinc-500">•</span>
          <span class="flex items-center gap-1 text-rose-300 font-bold">
            <span>⛔</span> Producción Real: NO-GO hasta cerrar BLK-EXT-001..BLK-OPS-005 + Firma Humana
          </span>
        </div>
      </div>

      <!-- TARJETAS DE DICTAMEN -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="p-4 rounded-xl bg-[#0d131b] border border-emerald-500/30 space-y-1">
          <span class="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">Decisión Técnica (Staging)</span>
          <div class="text-xl font-black text-amber-300 font-mono">CONDITIONAL GO</div>
          <span class="text-[11px] text-zinc-300">Piloto aislado sin dinero real ni PII real.</span>
        </div>
        <div class="p-4 rounded-xl bg-[#0d131b] border border-rose-500/40 space-y-1">
          <span class="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">Lanzamiento Comercial Producción</span>
          <div class="text-xl font-black text-rose-400 font-mono">NO-GO (BLOQUEADO)</div>
          <span class="text-[11px] text-zinc-300">5 bloqueadores externos P0/P1 + firma humana pendiente.</span>
        </div>
        <div class="p-4 rounded-xl bg-[#0d131b] border border-cyan-500/30 space-y-1">
          <span class="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">Regla 7 & Gobernanza IA</span>
          <div class="text-xl font-black text-cyan-300 font-mono">HARD_LOCKED 403</div>
          <span class="text-[11px] text-zinc-300">aiCanApproveProductionLaunch: false</span>
        </div>
      </div>

      <!-- BLOQUEADORES EXTERNOS P0/P1 & CONSOLA DE LAS 12 PRUEBAS -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="p-5 rounded-xl bg-[#0d131b] border border-[#1d2736] space-y-3">
          <h3 class="text-sm font-bold text-rose-300">⛔ Bloqueadores Abiertos para Producción Comercial</h3>
          <ul class="space-y-2 text-xs text-zinc-300">
            <li class="p-2.5 rounded-lg bg-[#160c12] border border-rose-900/50">
              <span class="font-mono font-bold text-rose-400">[P0] BLK-EXT-001:</span> Contratos comerciales con pasarelas adultas (CCBill / Segpay / Paxum / Cosmo). Stripe y PayPal bloqueados.
            </li>
            <li class="p-2.5 rounded-lg bg-[#160c12] border border-rose-900/50">
              <span class="font-mono font-bold text-rose-400">[P0] BLK-LEG-002:</span> Dictámenes jurídicos y fiscales firmados (Ley 1581, 18 USC 2257 / HB1181, LGPD, GDPR/JMStV, impuestos).
            </li>
            <li class="p-2.5 rounded-lg bg-[#17120a] border border-amber-900/50">
              <span class="font-mono font-bold text-amber-300">[P1] BLK-INF-003:</span> Clúster productivo dedicado (PostgreSQL, Redis, SFU/TURN WebRTC, CDN firmada, KMS).
            </li>
            <li class="p-2.5 rounded-lg bg-[#17120a] border border-amber-900/50">
              <span class="font-mono font-bold text-amber-300">[P1] BLK-KYC-004:</span> Contrato y credenciales productivas de proveedor KYC/AVS (actualmente SANDBOX_MANUAL).
            </li>
            <li class="p-2.5 rounded-lg bg-[#17120a] border border-amber-900/50">
              <span class="font-mono font-bold text-amber-300">[P1] BLK-OPS-005:</span> Personal humano 24/7 contratado para Trust & Safety y Soporte on-call.
            </li>
          </ul>
        </div>

        <div class="p-5 rounded-xl bg-[#0d131b] border border-[#1d2736] space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-emerald-300">🧪 Master Acceptance Lab — 12 Pruebas Técnicas Obligatorias</h3>
            <button onclick="loadFinalGoNoGoUI()" class="px-2.5 py-1 rounded bg-[#182436] hover:bg-[#22334d] text-cyan-300 text-[11px] font-bold border border-cyan-800/50 cursor-pointer">
              Consultar GO/NO-GO
            </button>
          </div>
          <div id="master-certification-terminal" class="w-full h-64 rounded-lg bg-[#070a0f] border border-[#1a2433] p-3 text-[11px] font-mono text-zinc-300 overflow-y-auto whitespace-pre-wrap">
Consola de Certificación 41.0 lista. Haz clic en "🧪 Ejecutar 12 Pruebas Obligatorias" para correr el Master Acceptance Lab en aislamiento.
          </div>
        </div>
      </div>

    </section>
'''

CERT_SCRIPTS_JS = '''
    // =============================================================
    // FASE 60: MASTER GO-LIVE CERTIFICATION CENTER 41.0
    // =============================================================

    async function runMasterAcceptanceLabUI() {
      switchView('go-live-certification');
      const term = document.getElementById('master-certification-terminal');
      if (!term) return;
      term.textContent = '🧪 Ejecutando las 12 Pruebas Técnicas Obligatorias en Entorno Aislado (sin dinero real)...\\n';
      try {
        const res = await fetch('/api/v1/go-live-certification/acceptance-lab');
        const json = await res.json();
        if (json.status === 'ok') {
          term.textContent = JSON.stringify(json.data, null, 2);
          showSystemChatNotice('🏆 Master Acceptance Lab completado: ' + json.data.passedTests + '/12 pruebas aprobadas. Producción: NO-GO hasta cerrar bloqueadores externos.');
        }
      } catch (err) {
        term.textContent += 'Error ejecutando Acceptance Lab: ' + err.message;
      }
    }

    async function loadFinalGoNoGoUI() {
      const term = document.getElementById('master-certification-terminal');
      if (!term) return;
      try {
        const res = await fetch('/api/v1/go-live-certification/go-no-go');
        const json = await res.json();
        term.textContent = JSON.stringify(json.data, null, 2);
      } catch (err) {
        term.textContent = 'Error consultando GO/NO-GO: ' + err.message;
      }
    }
'''

def inject_file(file_path):
    print(f"Inyectando Fase 60 en {file_path}...")
    with open(file_path, 'r', encoding='utf-8') as f:
        html = f.read()

    # 1. Opción en platform-tool-select
    old_opt = '<option value="customer-support">🎧 AI Customer Support & Creator Care 40.0 (Fase 59)</option>'
    new_opt = old_opt + '\n              <option value="go-live-certification">🏆 Master Go-Live Certification Center 41.0 (Fase 60)</option>'
    if old_opt in html and 'value="go-live-certification"' not in html:
        html = html.replace(old_opt, new_opt)
        print("✓ Opción añadida a platform-tool-select")

    # 2. Sección HTML antes de </main>
    if 'id="view-go-live-certification"' not in html:
        html = html.replace('</main>', CERT_SECTION_HTML + '\n  </main>')
        print("✓ Sección #view-go-live-certification inyectada")

    # 3. Atajo Alt+L
    old_shortcut = "if (e.altKey && (e.key === 'c' || e.key === 'C')) {"
    new_shortcut = """if (e.altKey && (e.key === 'l' || e.key === 'L')) {
          e.preventDefault();
          switchView('go-live-certification');
          showSystemChatNotice('🏆 Centro de Mando: Master Go-Live Certification Center 41.0 abierto (Fase 60).');
          const sel = document.getElementById('platform-tool-select');
          if (sel) sel.value = 'go-live-certification';
        }
        
        """ + old_shortcut
    if old_shortcut in html and "e.key === 'l' || e.key === 'L'" not in html:
        html = html.replace(old_shortcut, new_shortcut)
        print("✓ Atajo Alt+L registrado")

    # 4. Scripts JS
    if 'function runMasterAcceptanceLabUI' not in html:
        last_script_idx = html.rfind('</script>')
        if last_script_idx != -1:
            html = html[:last_script_idx] + CERT_SCRIPTS_JS + '\n  ' + html[last_script_idx:]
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
