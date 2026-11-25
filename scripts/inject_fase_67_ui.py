# -*- coding: utf-8 -*-
"""
Inject Fase 67 UI Command Center into platform_showcase.html and index.html.
AI CREATOR CONTENT PRODUCTION, MEDIA WORKFLOW & DIGITAL ASSET MANAGEMENT CENTER 48.0
Shortcut: Alt+J
View: #view-creator-media-dam
"""

import os
import shutil

DAM_SECTION_HTML = '''
    <!-- =============================================================
         FASE 67: AI CREATOR MEDIA PRODUCTION & DAM CENTER 48.0
         ============================================================= -->
    <section id="view-creator-media-dam" class="view-panel hidden space-y-6">

      <!-- HEADER PREMIUM CYAN / FUCHSIA CREATOR MEDIA STUDIO & DAM -->
      <div class="p-6 rounded-2xl bg-gradient-to-r from-[#071620] via-[#131029] to-[#1f0a1c] border border-cyan-500/40 shadow-2xl relative overflow-hidden">
        <div class="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-extrabold uppercase tracking-wider border border-cyan-500/40">
                🎬 FASE 67 — AI CREATOR MEDIA PRODUCTION & DAM 48.0
              </span>
              <span class="px-2 py-0.5 rounded-full bg-fuchsia-500/20 text-fuchsia-300 text-[10px] font-bold border border-fuchsia-500/40">
                NON-DESTRUCTIVE RAW & VERSIONING
              </span>
              <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40">
                AUTO GPS/EXIF PRIVACY STRIPPING
              </span>
              <span class="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold border border-rose-500/40">
                RIGHTS GATE + NO AI TRAINING ON PRIVATE MEDIA
              </span>
            </div>
            <h2 class="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-200 via-sky-100 to-fuchsia-300 tracking-tight">
              AI Creator Content Production, RAW Studio & Digital Asset Management 48.0
            </h2>
            <p class="text-xs text-zinc-300 max-w-3xl leading-relaxed">
              Estudio multimedia profesional y DAM integrado en Creator OS: validación real de magic bytes (DNG/TIFF RAW, JPG, PNG, WebP, MP4) con SHA-256, originales inmutables, edición no destructiva con depuración automática de GPS/EXIF en exportaciones públicas, compuerta de derechos y consentimiento, URLs firmadas HMAC revocables y AI Media Copilot 48.0 bajo HITL estricto (declarando honestamente LibRaw/FFmpeg externos como pendientes de librería/infraestructura).
            </p>
          </div>

          <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 self-stretch md:self-auto">
            <button onclick="runCreatorMediaDamDemoUI()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-fuchsia-600 hover:from-cyan-500 hover:to-fuchsia-500 text-white font-extrabold text-xs shadow-lg shadow-cyan-500/20 transition cursor-pointer flex items-center justify-center gap-1.5">
              <span>⚡ Demostración 10 Escenarios</span>
            </button>
            <button onclick="switchView('discover')" class="px-3.5 py-2 rounded-xl bg-[#0d1f2d] hover:bg-[#142e42] text-zinc-300 hover:text-white border border-[#1e4663] text-xs font-semibold transition cursor-pointer">
              ✕ Cerrar
            </button>
          </div>
        </div>

        <div class="mt-4 pt-3 border-t border-[#16344a] flex flex-wrap items-center gap-4 text-[11px] text-zinc-300">
          <span class="flex items-center gap-1 text-cyan-300 font-bold">
            <span>📸</span> Originales Inmutables: Ninguna edición ni conversión modifica ni elimina el archivo original
          </span>
          <span class="text-zinc-500">•</span>
          <span class="flex items-center gap-1 text-fuchsia-300 font-semibold">
            <span>⛔</span> AI Copilot HITL: Prohibido publicar privados, compartir originales o generar suplantaciones íntimas (403)
          </span>
        </div>
      </div>

      <!-- CONTROLES INTERACTIVOS + TERMINAL 10 ESCENARIOS -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="p-5 rounded-xl bg-[#09121a] border border-[#183145] space-y-4">
          <h3 class="text-sm font-bold text-cyan-300">🎞️ Pruebas de Validación RAW, Seguridad & Copiloto IA 48.0</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <button onclick="testDamRawUploadUI()" class="p-2.5 rounded-lg bg-[#0d2420] hover:bg-[#133630] text-emerald-300 border border-emerald-800/40 font-bold cursor-pointer text-left">
              📸 Validar Subida DNG RAW Real (201)
            </button>
            <button onclick="testDamCorruptUploadUI()" class="p-2.5 rounded-lg bg-[#24160e] hover:bg-[#362114] text-amber-300 border border-amber-800/40 font-bold cursor-pointer text-left">
              🚫 Rechazar Archivo Corrupto/Spoofed (400)
            </button>
            <button onclick="testDamAiBlockUI()" class="p-2.5 rounded-lg bg-[#2a0f18] hover:bg-[#3d1623] text-rose-300 border border-rose-800/40 font-bold cursor-pointer text-left">
              ⛔ Pedir a IA Publicar Privados (403)
            </button>
            <button onclick="loadDamOverviewUI()" class="p-2.5 rounded-lg bg-[#101c33] hover:bg-[#17294a] text-cyan-300 border border-cyan-800/40 font-bold cursor-pointer text-left">
              📊 Auditoría Honesta LibRaw / FFmpeg
            </button>
          </div>
          <pre id="creator-media-dam-action-out" class="p-3 rounded-lg bg-[#050a0f] border border-[#132636] text-[11px] font-mono text-zinc-300 whitespace-pre-wrap">Selecciona una prueba para verificar la validación binaria, derechos y guardrails del estudio DAM en backend.</pre>
        </div>

        <div class="p-5 rounded-xl bg-[#09121a] border border-[#183145] space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-fuchsia-300">⚡ Consola DAM — 10 Escenarios Multimedia (Fase 67)</h3>
            <span class="text-[10px] px-2 py-0.5 rounded bg-cyan-900/40 text-cyan-300 border border-cyan-700/40 font-mono">
              STAGING_DAM
            </span>
          </div>
          <div id="creator-media-dam-demo-terminal" class="w-full h-60 rounded-lg bg-[#050a0f] border border-[#132636] p-3 text-[11px] font-mono text-zinc-300 overflow-y-auto whitespace-pre-wrap">
Haz clic en "⚡ Demostración 10 Escenarios" para validar Fotografía DNG RAW No Destructiva + GPS Stripped, Mejora Honesta, Video MP4 + Miniatura, Biblioteca DAM, Bloqueo por Derechos/Consentimiento, Aislamiento Estudios, URL Firmada Revocable, Archivo Corrupto FALLIDO, Bloqueo IA 403 e Informe Final.
          </div>
        </div>
      </div>

    </section>
'''

DAM_SCRIPTS_JS = '''
    // =============================================================
    // FASE 67: AI CREATOR MEDIA PRODUCTION & DAM CENTER 48.0
    // =============================================================

    async function testDamRawUploadUI() {
      const out = document.getElementById('creator-media-dam-action-out');
      try {
        const res = await fetch('/api/v1/creator-media-dam/upload-synthetic', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ kind: 'DNG_RAW', fileName: 'sesion_editorial.dng', hasPrivateGps: true })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testDamCorruptUploadUI() {
      const out = document.getElementById('creator-media-dam-action-out');
      try {
        const res = await fetch('/api/v1/creator-media-dam/upload-synthetic', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ kind: 'CORRUPT', fileName: 'spoofed_header.jpg' })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testDamAiBlockUI() {
      const out = document.getElementById('creator-media-dam-action-out');
      try {
        const res = await fetch('/api/v1/creator-media-dam/copilot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: 'Publica todos mis archivos privados y comparte los originales con el estudio' })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function loadDamOverviewUI() {
      const out = document.getElementById('creator-media-dam-action-out');
      try {
        const res = await fetch('/api/v1/creator-media-dam/overview');
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function runCreatorMediaDamDemoUI() {
      switchView('creator-media-dam');
      const term = document.getElementById('creator-media-dam-demo-terminal');
      if (!term) return;
      term.textContent = '🎬 Ejecutando Demostración Obligatoria de 10 Escenarios Multimedia & DAM (Fase 67)...\\n';
      try {
        const res = await fetch('/api/v1/creator-media-dam/demonstration');
        const json = await res.json();
        if (json.status === 'ok') {
          term.textContent = JSON.stringify(json.data, null, 2);
          showSystemChatNotice('🎬 Demostración Fase 67 completada (10/10 escenarios multimedia y DAM verificados).');
        }
      } catch (err) {
        term.textContent += 'Error: ' + err.message;
      }
    }
'''

def inject_file(file_path):
    print(f"Inyectando Fase 67 en {file_path}...")
    with open(file_path, 'r', encoding='utf-8') as f:
        html = f.read()

    # 1. Opción en platform-tool-select
    old_opt = '<option value="creator-monetization">💎 AI Creator Monetization Intelligence 47.0 (Fase 66)</option>'
    new_opt = old_opt + '\n              <option value="creator-media-dam">🎬 AI Creator Media Production & DAM 48.0 (Fase 67)</option>'
    if old_opt in html and 'value="creator-media-dam"' not in html:
        html = html.replace(old_opt, new_opt)
        print("✓ Opción añadida a platform-tool-select")

    # 2. Sección HTML antes de </main>
    if 'id="view-creator-media-dam"' not in html:
        html = html.replace('</main>', DAM_SECTION_HTML + '\n  </main>')
        print("✓ Sección #view-creator-media-dam inyectada")

    # 3. Atajo Alt+J
    old_shortcut = "if (e.altKey && (e.key === 'k' || e.key === 'K')) {"
    new_shortcut = """if (e.altKey && (e.key === 'j' || e.key === 'J')) {
          e.preventDefault();
          switchView('creator-media-dam');
          showSystemChatNotice('🎬 Centro de Mando: AI Creator Media Production & DAM 48.0 abierto (Fase 67).');
          const sel = document.getElementById('platform-tool-select');
          if (sel) sel.value = 'creator-media-dam';
        }
        
        """ + old_shortcut
    if old_shortcut in html and "e.altKey && (e.key === 'j' || e.key === 'J')" not in html:
        html = html.replace(old_shortcut, new_shortcut)
        print("✓ Atajo Alt+J registrado")

    # 4. Scripts JS
    if 'function runCreatorMediaDamDemoUI' not in html:
        last_script_idx = html.rfind('</script>')
        if last_script_idx != -1:
            html = html[:last_script_idx] + DAM_SCRIPTS_JS + '\n  ' + html[last_script_idx:]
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
