from pathlib import Path
import shutil

path = Path("platform_showcase.html")
html = path.read_text(encoding="utf-8")

opt_anchor = '<option value="discovery-center">🔍 Creator Discovery, Recommendations &amp; Growth 97.0 (Fase 116)</option>'
opt_new = opt_anchor + '\n          <option value="support-center">🎧 Enterprise Support, Helpdesk &amp; Incident Resolution 98.0 (Fase 117)</option>'
assert opt_anchor in html, "Select option anchor missing"
html = html.replace(opt_anchor, opt_new, 1)

btn_anchor = """          <button id="btn-studio-shortcut-discovery-center" onclick="switchView('discovery-center'); loadDiscoveryCenterOverviewUI();" class="px-3.5 py-2 rounded-xl bg-indigo-700 hover:bg-indigo-600 border border-violet-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            🔍 Discovery 97.0
          </button>"""
btn_new = btn_anchor + """
          <button id="btn-studio-shortcut-support-center" onclick="switchView('support-center'); loadSupportCenterOverviewUI();" class="px-3.5 py-2 rounded-xl bg-violet-700 hover:bg-violet-600 border border-indigo-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            🎧 Support 98.0
          </button>"""
assert btn_anchor in html, "Studio shortcut anchor missing"
html = html.replace(btn_anchor, btn_new, 1)

tool_anchor = """      if (viewName === 'discovery-center' && typeof loadDiscoveryCenterOverviewUI === 'function') {
        loadDiscoveryCenterOverviewUI();
      }"""
tool_new = tool_anchor + """
      if (viewName === 'support-center' && typeof loadSupportCenterOverviewUI === 'function') {
        loadSupportCenterOverviewUI();
      }"""
assert tool_anchor in html, "handlePlatformTool anchor missing"
html = html.replace(tool_anchor, tool_new, 1)

sec_anchor = "    <!-- FASE 97: ROOM COMMERCE DRAWER ADAPTABLE (COMPATIBLE CON MINI-PLAYER FLOTANTE) -->"
sec_html = """    <!-- FASE 117: AI ENTERPRISE SUPPORT, INTELLIGENT HELPDESK & INCIDENT RESOLUTION 98.0 -->
    <section id="view-support-center" class="hidden min-h-screen text-slate-100 p-4 sm:p-6 md:p-8 overflow-x-hidden" style="background: var(--ds-bg-graphite, #0b0d13);">
      <div class="max-w-7xl mx-auto space-y-6">
        <div class="rounded-2xl border border-violet-500/30 bg-gradient-to-r from-[#121626] via-[#181c34] to-[#121626] p-5 sm:p-6 shadow-2xl">
          <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/15 border border-violet-400/30 text-violet-300 text-xs font-semibold mb-2">
                <span>FASE 117 · 98.0</span>
                <span>·</span>
                <span id="f117-broadcast-badge">Broadcast: DESHABILITADO · Máx 1080p</span>
              </div>
              <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">Enterprise Support &amp; Helpdesk Center 98.0</h1>
              <p class="text-slate-300 text-sm mt-1">Tickets persistentes, base de conocimientos, soporte OBS/Pagos/PPV, asistente IA supervisado y gobernanza de 6 roles.</p>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <select id="f117-role-select" onchange="loadSupportCenterOverviewUI()" class="px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-700 text-xs text-slate-100">
                <option value="VIEWER" selected>Espectador (viewer-1)</option>
                <option value="MODEL">Modelo (creator_valentina)</option>
                <option value="STUDIO">Estudio (studio-aurora-01)</option>
                <option value="MODERATOR">Moderador (mod-1)</option>
                <option value="ADMIN">Administrador (admin-1)</option>
                <option value="SUPER_ADMIN">Super Admin (superadmin-1)</option>
              </select>
              <button id="f117-btn-run-demo" onclick="f117RunDemo()" class="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold shadow cursor-pointer transition">
                Ejecutar Lab 20/20
              </button>
            </div>
          </div>
          <div id="f117-demo-banner" class="hidden mt-4 rounded-xl border border-emerald-500/30 bg-emerald-950/30 p-3 text-xs text-emerald-200"></div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <!-- Create Ticket -->
          <div class="lg:col-span-5 rounded-2xl border border-slate-800 bg-[#121622] p-5 space-y-3">
            <h2 class="text-base font-bold text-white">Crear Ticket de Soporte</h2>
            <div class="space-y-2.5 text-xs">
              <select id="f117-tkt-category" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white">
                <option value="OBS">OBS Studio (≤1080p)</option>
                <option value="SUSCRIPCIONES">Suscripciones</option>
                <option value="PAGOS">Pagos Sandbox</option>
                <option value="PPV">Contenido PPV</option>
                <option value="RETIROS">Ganancias &amp; Retiros</option>
                <option value="CUENTA">Cuenta &amp; Recuperación</option>
                <option value="MODERACION">Moderación &amp; Seguridad</option>
              </select>
              <input id="f117-tkt-subject" type="text" placeholder="Asunto del ticket..." class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white" />
              <textarea id="f117-tkt-desc" rows="3" placeholder="Describe tu solicitud (sin contraseñas ni stream keys)..." class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"></textarea>
              <button id="f117-btn-create-tkt" onclick="f117CreateTicket()" class="w-full px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold cursor-pointer">
                Enviar Solicitud
              </button>
              <div id="f117-tkt-feedback" class="text-xs text-indigo-300"></div>
            </div>
          </div>

          <!-- Mis Solicitudes -->
          <div class="lg:col-span-7 rounded-2xl border border-slate-800 bg-[#121622] p-5 space-y-3">
            <div class="flex items-center justify-between gap-2">
              <h2 class="text-base font-bold text-white">Mis Solicitudes</h2>
              <span id="f117-livechat-badge" class="px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 text-[11px]">Chat: verificando...</span>
            </div>
            <div id="f117-tickets-list" class="space-y-2 text-xs max-h-72 overflow-y-auto"></div>
          </div>
        </div>

        <!-- Knowledge Base & AI Copilot -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div class="rounded-2xl border border-slate-800 bg-[#121622] p-5 space-y-3">
            <div class="flex items-center justify-between gap-2">
              <h3 class="text-base font-bold text-white">Base de Conocimientos</h3>
              <input id="f117-kb-search" type="text" placeholder="Buscar guía..." oninput="f117SearchKb()" class="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white" />
            </div>
            <div id="f117-kb-list" class="space-y-2 text-xs"></div>
          </div>

          <div class="rounded-2xl border border-slate-800 bg-[#121622] p-5 space-y-3">
            <h3 class="text-base font-bold text-white">AI Support Copilot 98.0</h3>
            <div class="flex gap-2">
              <input id="f117-copilot-input" type="text" placeholder="Pregunta sobre OBS, PPV o prueba rechazo de retiro..." class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white" />
              <button id="f117-btn-copilot" onclick="f117AskCopilot()" class="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-violet-500/40 text-xs font-semibold text-violet-200 cursor-pointer shrink-0">Consultar</button>
            </div>
            <div id="f117-copilot-output" class="rounded-xl bg-slate-950/70 border border-slate-800 p-3 text-xs text-slate-300">Asistente listo para orientar sin modificar saldos ni activar cámaras.</div>
          </div>
        </div>
      </div>
    </section>

"""
assert sec_anchor in html, "Section anchor missing"
html = html.replace(sec_anchor, sec_html + sec_anchor, 1)

script_anchor = "    async function loadDiscoveryCenterOverviewUI() {"
assert script_anchor in html, "Script anchor missing"

js_code = """    function f117Actor() {
      const sel = document.getElementById('f117-role-select');
      const role = sel ? sel.value : 'VIEWER';
      const userMap = {
        VIEWER: 'viewer-1',
        MODEL: 'creator_valentina',
        STUDIO: 'studio-aurora-01',
        MODERATOR: 'mod-1',
        ADMIN: 'admin-1',
        SUPER_ADMIN: 'superadmin-1'
      };
      return {
        role,
        actorId: userMap[role] || 'viewer-1',
        studioId: role === 'STUDIO' ? 'studio-aurora-01' : undefined
      };
    }

    async function loadSupportCenterOverviewUI() {
      const actor = f117Actor();
      const qs = `role=${encodeURIComponent(actor.role)}&userId=${encodeURIComponent(actor.actorId)}${actor.studioId ? '&studioId=' + encodeURIComponent(actor.studioId) : ''}`;
      const res = await fetch(`/api/v1/support-center/overview?${qs}`);
      const json = await res.json();
      if (json.status === 'ok' && json.data) {
        const badge = document.getElementById('f117-broadcast-badge');
        if (badge) {
          const b = json.data.broadcastPolicy?.broadcastEnabled ? 'HABILITADO' : 'DESHABILITADO';
          badge.textContent = `Broadcast: ${b} · Máx ${json.data.maxResolution || '1920x1080'}`;
        }
        const chatBadge = document.getElementById('f117-livechat-badge');
        if (chatBadge && json.data.liveChat) {
          chatBadge.textContent = `Chat: ${json.data.liveChat.status} (${json.data.liveChat.connectedAgentsCount} agentes)`;
        }
        f117RenderTickets(json.data.myTickets || []);
        f117RenderKb(json.data.knowledgeBase || []);
      }
    }

    function f117RenderTickets(list) {
      const el = document.getElementById('f117-tickets-list');
      if (!el) return;
      if (!list.length) {
        el.innerHTML = '<div class="rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-slate-400">No hay solicitudes visibles para este rol.</div>';
        return;
      }
      el.innerHTML = list.map((t) => `
        <div class="rounded-xl border border-slate-800 bg-slate-900/70 p-3 flex items-center justify-between gap-2">
          <div>
            <div class="font-semibold text-white">${t.ticketId} · ${t.subject}</div>
            <div class="text-slate-400">${t.category} · Prioridad: ${t.priority} · Mensajes: ${(t.messages || []).length}</div>
          </div>
          <span class="px-2 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 text-[10px] font-bold">${t.status}</span>
        </div>
      `).join('');
    }

    function f117RenderKb(list) {
      const el = document.getElementById('f117-kb-list');
      if (!el) return;
      el.innerHTML = list.map((a) => `
        <div class="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
          <div class="font-semibold text-white">${a.title} <span class="text-indigo-300">(${a.category})</span></div>
          <p class="text-slate-400 mt-0.5">${a.body}</p>
        </div>
      `).join('');
    }

    async function f117CreateTicket() {
      const actor = f117Actor();
      const category = document.getElementById('f117-tkt-category')?.value || 'OBS';
      const subject = document.getElementById('f117-tkt-subject')?.value || '';
      const description = document.getElementById('f117-tkt-desc')?.value || '';
      const fb = document.getElementById('f117-tkt-feedback');
      const res = await fetch('/api/v1/support-center/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actor, category, subject, description })
      });
      const json = await res.json();
      if (fb) {
        fb.textContent = json.status === 'ok'
          ? `Ticket creado: ${json.data.ticketId} (${json.data.status})`
          : `Error ${res.status}: ${json.message}`;
      }
      if (json.status === 'ok') await loadSupportCenterOverviewUI();
    }

    async function f117SearchKb() {
      const q = encodeURIComponent((document.getElementById('f117-kb-search')?.value || '').trim());
      const res = await fetch(`/api/v1/support-center/kb?query=${q}`);
      const json = await res.json();
      if (json.status === 'ok') f117RenderKb(json.data || []);
    }

    async function f117AskCopilot() {
      const actor = f117Actor();
      const prompt = document.getElementById('f117-copilot-input')?.value || 'Cómo configuro OBS a 1080p?';
      const out = document.getElementById('f117-copilot-output');
      const res = await fetch('/api/v1/support-center/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actor, prompt })
      });
      const json = await res.json();
      if (out) {
        out.textContent = json.status === 'ok'
          ? `${json.data.answer} (Máx ${json.data.maxResolution})`
          : `HTTP ${res.status}: ${json.message}`;
      }
    }

    async function f117RunDemo() {
      const res = await fetch('/api/v1/support-center/demonstration', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });
      const json = await res.json();
      const banner = document.getElementById('f117-demo-banner');
      if (banner && json.status === 'ok') {
        banner.classList.remove('hidden');
        banner.textContent = `Lab Fase 117: ${json.data.passedCount}/${json.data.totalCount} escenarios aprobados · broadcastEnabled=${json.data.broadcastEnabledAtEnd} · maxResolution=${json.data.maxResolution}`;
      }
    }

"""

html = html.replace(script_anchor, js_code + script_anchor, 1)
path.write_text(html, encoding="utf-8")
shutil.copyfile("platform_showcase.html", "index.html")
print("INJECTED_FASE_117_UI_OK")
