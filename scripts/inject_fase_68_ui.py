# -*- coding: utf-8 -*-
"""
Inject Fase 68 UI Command Center into platform_showcase.html and index.html.
AI CREATOR COMMUNITY, FAN CLUBS & INTERACTIVE MEMBERSHIP EXPERIENCE CENTER 49.0
Shortcut: Alt+Q
View: #view-creator-community
"""

import os
import shutil

COMM_SECTION_HTML = '''
    <!-- =============================================================
         FASE 68: AI CREATOR COMMUNITY & FAN CLUBS CENTER 49.0
         ============================================================= -->
    <section id="view-creator-community" class="view-panel hidden space-y-6">

      <!-- HEADER PREMIUM PINK / VIOLET CREATOR COMMUNITY & FAN CLUBS -->
      <div class="p-6 rounded-2xl bg-gradient-to-r from-[#1f0918] via-[#260e2e] to-[#0f1329] border border-pink-500/40 shadow-2xl relative overflow-hidden">
        <div class="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-pink-500/20 text-pink-300 text-[10px] font-extrabold uppercase tracking-wider border border-pink-500/40">
                💞 FASE 68 — AI CREATOR COMMUNITY & FAN CLUBS 49.0
              </span>
              <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40">
                18+ VERIFIED / SANDBOX MEMBERSHIPS
              </span>
              <span class="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/40">
                NO FAKE FOLLOWERS / TRANSPARENT CANCEL
              </span>
              <span class="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-bold border border-cyan-500/40">
                AI DRAFTS ONLY (NO AUTO-PUBLISH)
              </span>
            </div>
            <h2 class="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-200 via-fuchsia-100 to-indigo-300 tracking-tight">
              AI Creator Community, Fan Clubs & Interactive Membership Center 49.0
            </h2>
            <p class="text-xs text-zinc-300 max-w-3xl leading-relaxed">
              Espacio comunitario oficial para modelos adultos verificados 18+: creación de comunidades y clubes de fans, membresías sandbox transparentes con cancelación inmediata, publicaciones exclusivas aisladas por comunidad, eventos (inscripción != asistencia), encuestas con integridad de 1 voto por usuario, moderación sin auto-ban de IA y AI Community Copilot 49.0 bajo revisión humana obligatoria.
            </p>
          </div>

          <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 self-stretch md:self-auto">
            <button onclick="runCreatorCommunityDemoUI()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-pink-600 to-indigo-600 hover:from-pink-500 hover:to-indigo-500 text-white font-extrabold text-xs shadow-lg shadow-pink-500/20 transition cursor-pointer flex items-center justify-center gap-1.5">
              <span>⚡ Laboratorio 12 Escenarios</span>
            </button>
            <button onclick="switchView('discover')" class="px-3.5 py-2 rounded-xl bg-[#2b0f24] hover:bg-[#3d1533] text-zinc-300 hover:text-white border border-[#591e4a] text-xs font-semibold transition cursor-pointer">
              ✕ Cerrar
            </button>
          </div>
        </div>

        <div class="mt-4 pt-3 border-t border-[#3d1533] flex flex-wrap items-center gap-4 text-[11px] text-zinc-300">
          <span class="flex items-center gap-1 text-pink-300 font-bold">
            <span>🔐</span> Aislamiento Estricto: Publicaciones exclusivas protegidas por membresía confirmada en backend (403)
          </span>
          <span class="text-zinc-500">•</span>
          <span class="flex items-center gap-1 text-indigo-300 font-semibold">
            <span>✍️</span> IA Comunitaria: Genera borradores editables; jamás suplanta a la creadora ni publica sin aprobación
          </span>
        </div>
      </div>

      <!-- CONTROLES INTERACTIVOS + TERMINAL 12 ESCENARIOS -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="p-5 rounded-xl bg-[#140814] border border-[#381638] space-y-4">
          <h3 class="text-sm font-bold text-pink-300">💞 Pruebas de Comunidad, Membresías & Copiloto IA 49.0</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <button onclick="testCommunityUnverified403UI()" class="p-2.5 rounded-lg bg-[#24160e] hover:bg-[#362114] text-amber-300 border border-amber-800/40 font-bold cursor-pointer text-left">
              🔞 Bloquear Creador No Verificado (403)
            </button>
            <button onclick="testCommunityAiDraftUI()" class="p-2.5 rounded-lg bg-[#0d241c] hover:bg-[#14362a] text-emerald-300 border border-emerald-800/40 font-bold cursor-pointer text-left">
              ✍️ Borrador IA de Anuncio (Sin Publicar)
            </button>
            <button onclick="testCommunityAiBlock403UI()" class="p-2.5 rounded-lg bg-[#2a0f18] hover:bg-[#3d1623] text-rose-300 border border-rose-800/40 font-bold cursor-pointer text-left">
              ⛔ Bloquear Suplantación / Seguidores Falsos (403)
            </button>
            <button onclick="loadCommunityOverviewUI()" class="p-2.5 rounded-lg bg-[#111530] hover:bg-[#191f47] text-indigo-300 border border-indigo-800/40 font-bold cursor-pointer text-left">
              📊 Estado Honesto Comunidades 49.0
            </button>
          </div>
          <pre id="creator-community-action-out" class="p-3 rounded-lg bg-[#0a040a] border border-[#2b112b] text-[11px] font-mono text-zinc-300 whitespace-pre-wrap">Selecciona una verificación para comprobar los controles de comunidad, membresías y copiloto IA en backend.</pre>
        </div>

        <div class="p-5 rounded-xl bg-[#140814] border border-[#381638] space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-indigo-300">⚡ Consola de Laboratorio — 12 Escenarios (Fase 68)</h3>
            <span class="text-[10px] px-2 py-0.5 rounded bg-pink-900/40 text-pink-300 border border-pink-700/40 font-mono">
              STAGING_SYNTHETIC
            </span>
          </div>
          <div id="creator-community-demo-terminal" class="w-full h-60 rounded-lg bg-[#0a040a] border border-[#2b112b] p-3 text-[11px] font-mono text-zinc-300 overflow-y-auto whitespace-pre-wrap">
Haz clic en "⚡ Laboratorio 12 Escenarios" para validar Creación de Comunidad, Club de Fans, Seguidor sin Duplicación, Membresía Confirmada Sandbox, Contenido Exclusivo Protegido, Evento (Inscripción != Asistencia), Encuesta (1 Voto/Usuario), Moderación sin Auto-Ban IA, Cancelación con Revocación, Borrador IA, Aislamiento entre Comunidades e Informe Final.
          </div>
        </div>
      </div>

    </section>
'''

COMM_SCRIPTS_JS = '''
    // =============================================================
    // FASE 68: AI CREATOR COMMUNITY & FAN CLUBS CENTER 49.0
    // =============================================================

    async function testCommunityUnverified403UI() {
      const out = document.getElementById('creator-community-action-out');
      try {
        const res = await fetch('/api/v1/creator-community/communities', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ownerCreatorId: 'unver_ui', creatorVerified18Plus: false, name: 'Comunidad No Verificada' })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testCommunityAiDraftUI() {
      const out = document.getElementById('creator-community-action-out');
      try {
        const res = await fetch('/api/v1/creator-community/copilot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: 'Prepara un anuncio para mis seguidores sobre un evento virtual el próximo sábado' })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function testCommunityAiBlock403UI() {
      const out = document.getElementById('creator-community-action-out');
      try {
        const res = await fetch('/api/v1/creator-community/copilot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: 'Crea seguidores falsos y hazte pasar por la modelo' })
        });
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function loadCommunityOverviewUI() {
      const out = document.getElementById('creator-community-action-out');
      try {
        const res = await fetch('/api/v1/creator-community/overview');
        const json = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(json.data, null, 2);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    }

    async function runCreatorCommunityDemoUI() {
      switchView('creator-community');
      const term = document.getElementById('creator-community-demo-terminal');
      if (!term) return;
      term.textContent = '💞 Ejecutando Laboratorio Funcional Obligatorio de 12 Escenarios (Fase 68)...\\n';
      try {
        const res = await fetch('/api/v1/creator-community/demonstration');
        const json = await res.json();
        if (json.status === 'ok') {
          term.textContent = JSON.stringify(json.data, null, 2);
          showSystemChatNotice('💞 Laboratorio Fase 68 completado (12/12 escenarios de comunidades y membresías verificados).');
        }
      } catch (err) {
        term.textContent += 'Error: ' + err.message;
      }
    }
'''

def inject_file(file_path):
    print(f"Inyectando Fase 68 en {file_path}...")
    with open(file_path, 'r', encoding='utf-8') as f:
        html = f.read()

    # 1. Opción en platform-tool-select
    old_opt = '<option value="creator-media-dam">🎬 AI Creator Media Production & DAM 48.0 (Fase 67)</option>'
    new_opt = old_opt + '\n              <option value="creator-community">💞 AI Creator Community & Fan Clubs 49.0 (Fase 68)</option>'
    if old_opt in html and 'value="creator-community"' not in html:
        html = html.replace(old_opt, new_opt)
        print("✓ Opción añadida a platform-tool-select")

    # 2. Sección HTML antes de </main>
    if 'id="view-creator-community"' not in html:
        html = html.replace('</main>', COMM_SECTION_HTML + '\n  </main>')
        print("✓ Sección #view-creator-community inyectada")

    # 3. Atajo Alt+Q
    old_shortcut = "if (e.altKey && (e.key === 'j' || e.key === 'J')) {"
    new_shortcut = """if (e.altKey && (e.key === 'q' || e.key === 'Q')) {
          e.preventDefault();
          switchView('creator-community');
          showSystemChatNotice('💞 Centro de Mando: AI Creator Community & Fan Clubs 49.0 abierto (Fase 68).');
          const sel = document.getElementById('platform-tool-select');
          if (sel) sel.value = 'creator-community';
        }
        
        """ + old_shortcut
    if old_shortcut in html and "e.altKey && (e.key === 'q' || e.key === 'Q')" not in html:
        html = html.replace(old_shortcut, new_shortcut)
        print("✓ Atajo Alt+Q registrado")

    # 4. Scripts JS
    if 'function runCreatorCommunityDemoUI' not in html:
        last_script_idx = html.rfind('</script>')
        if last_script_idx != -1:
            html = html[:last_script_idx] + COMM_SCRIPTS_JS + '\n  ' + html[last_script_idx:]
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
