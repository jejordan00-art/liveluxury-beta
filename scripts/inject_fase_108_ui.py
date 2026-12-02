from pathlib import Path
import shutil

ROOT = Path(r"d:/proyectos/webcams")
ps_path = ROOT / "platform_showcase.html"
idx_path = ROOT / "index.html"
html = ps_path.read_text(encoding="utf-8")

# 1. Option in #platform-tool-select
opt_anchor = '<option value="trust-safety-ops">🛡️ AI Trust & Safety & Moderation Center 88.0 (Fase 107)</option>'
opt_new = opt_anchor + '\n          <option value="communication-ops">💬 AI Real-Time Chat & Communication Center 89.0 (Fase 108)</option>'
if 'value="communication-ops"' not in html:
    assert opt_anchor in html, "Select option anchor missing"
    html = html.replace(opt_anchor, opt_new, 1)

# 2. Shortcut button in #view-studio
btn_anchor = """          <button id="btn-studio-shortcut-trust-safety-ops" onclick="switchView('trust-safety-ops'); loadTrustSafetyOpsOverviewUI();" class="px-3.5 py-2 rounded-xl bg-rose-700 hover:bg-rose-600 border border-rose-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            🛡️ TRUST & SAFETY (88.0)
          </button>"""
btn_new = btn_anchor + """
          <button id="btn-studio-shortcut-communication-ops" onclick="switchView('communication-ops'); loadCommunicationOpsOverviewUI();" class="px-3.5 py-2 rounded-xl bg-cyan-700 hover:bg-cyan-600 border border-cyan-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            💬 CHAT & COMMS (89.0)
          </button>"""
if "btn-studio-shortcut-communication-ops" not in html:
    assert btn_anchor in html, "Studio shortcut anchor missing"
    html = html.replace(btn_anchor, btn_new, 1)

# 3. handlePlatformTool(viewName)
tool_anchor = """      if (viewName === 'trust-safety-ops' && typeof loadTrustSafetyOpsOverviewUI === 'function') {
        loadTrustSafetyOpsOverviewUI();
      }"""
tool_new = tool_anchor + """
      if (viewName === 'communication-ops' && typeof loadCommunicationOpsOverviewUI === 'function') {
        loadCommunicationOpsOverviewUI();
      }"""
if "viewName === 'communication-ops'" not in html:
    assert tool_anchor in html, "handlePlatformTool anchor missing"
    html = html.replace(tool_anchor, tool_new, 1)

# 4. Section #view-communication-ops before Fase 97 marker
sec_anchor = "    <!-- FASE 97: ROOM COMMERCE DRAWER ADAPTABLE (COMPATIBLE CON MINI-PLAYER FLOTANTE) -->"
sec_html = """    <!-- FASE 108: AI REAL-TIME CHAT, PRIVATE MESSAGING & CREATOR COMMUNICATION CENTER 89.0 -->
    <section id="view-communication-ops" class="hidden min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-6 md:p-8 overflow-x-hidden">
      <div class="max-w-7xl mx-auto space-y-6">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-slate-900/90 border border-cyan-500/30 rounded-2xl p-5 shadow-xl">
          <div>
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 text-xs font-semibold mb-2">
              FASE 108 • COMMUNICATION &amp; CHAT CENTER 89.0
            </div>
            <h2 class="text-2xl md:text-3xl font-black tracking-tight text-white">Chat en Tiempo Real, Mensajes Privados y Comunicación Estudio–Modelo</h2>
            <p class="text-xs sm:text-sm text-slate-400 mt-1">
              WebSockets reales (/ws/chat-ops), deduplicación, canal Estudio–Modelo, colores por recarga confirmada (30 días), insignias, traducción y Copiloto 89.0.
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <select id="f108-role-select" onchange="loadCommunicationOpsOverviewUI()" class="px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs font-semibold text-white">
              <option value="SUPER_ADMIN">SUPER_ADMIN</option>
              <option value="ADMIN">ADMIN</option>
              <option value="MODERATOR">MODERATOR</option>
              <option value="STUDIO">STUDIO</option>
              <option value="MODEL">MODEL</option>
              <option value="VIEWER">VIEWER</option>
            </select>
            <button id="f108-btn-refresh" onclick="loadCommunicationOpsOverviewUI()" class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold text-white cursor-pointer">
              ↻ Actualizar
            </button>
            <button id="f108-btn-run-demo" onclick="runCommunicationOpsDemoUI()" class="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-xs font-bold text-white shadow cursor-pointer">
              ▶ Ejecutar Lab 32/32
            </button>
          </div>
        </div>

        <div id="f108-kpi-grid" class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div class="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
            <div class="text-xs text-slate-400">Canales / Clientes WS</div>
            <div id="f108-kpi-channels" class="text-xl font-black text-white mt-1">--</div>
          </div>
          <div class="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
            <div class="text-xs text-slate-400">Niveles / Colores Activos</div>
            <div id="f108-kpi-colors" class="text-xl font-black text-amber-300 mt-1">--</div>
          </div>
          <div class="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
            <div class="text-xs text-slate-400">Reportes / Auditoría</div>
            <div id="f108-kpi-audit" class="text-xl font-black text-cyan-300 mt-1">--</div>
          </div>
          <div class="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
            <div class="text-xs text-slate-400">Gobernanza Emisión</div>
            <div id="f108-kpi-gov" class="text-xs font-bold text-emerald-300 mt-2 break-words">broadcast_enabled=false • 1080p</div>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div class="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h3 class="text-base font-bold text-white">Mensajería en Tiempo Real &amp; Beneficios</h3>
              <select id="f108-channel-kind" class="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white">
                <option value="PUBLIC_ROOM">Chat Público (pub-room-valeria)</option>
                <option value="STUDIO_MODEL">Estudio ↔ Modelo (studio-aura)</option>
                <option value="PRIVATE_MODEL_VIEWER">Privado Modelo ↔ Espectador</option>
                <option value="SUPPORT">Centro de Soporte</option>
              </select>
            </div>
            <div class="flex flex-col sm:flex-row gap-2">
              <input id="f108-msg-input" type="text" value="Hola desde Communication Center 89.0! 🔥" class="flex-1 px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white" />
              <button id="f108-btn-send-msg" onclick="sendCommunicationOpsMessageUI()" class="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white cursor-pointer">
                Enviar
              </button>
            </div>
            <div class="flex flex-wrap gap-2">
              <button id="f108-btn-sandbox-recharge" onclick="triggerSandboxRechargeUI()" class="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-xs font-bold text-white cursor-pointer">
                💎 Simular Recarga Confirmada (30d Color)
              </button>
            </div>
            <div id="f108-messages-list" class="space-y-2 max-h-60 overflow-y-auto text-xs"></div>
          </div>

          <div class="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
            <h3 class="text-base font-bold text-white">Copiloto Comunicación 89.0 &amp; Lab 32/32</h3>
            <div class="flex flex-col sm:flex-row gap-2">
              <input id="f108-copilot-cmd" type="text" value="Revisa errores de comunicación, identifica mensajes duplicados y verifica permisos" class="flex-1 px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white" />
              <button id="f108-btn-copilot" onclick="runCommunicationOpsCopilotUI()" class="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-bold text-white cursor-pointer">
                🤖 Consultar Copiloto
              </button>
            </div>
            <pre id="f108-demo-terminal" class="bg-slate-950 border border-slate-800 rounded-xl p-3 text-[11px] leading-relaxed text-cyan-300 overflow-x-auto max-h-72 overflow-y-auto whitespace-pre-wrap break-words">Listo para ejecutar Communication &amp; Chat Center 89.0...</pre>
          </div>
        </div>
      </div>
    </section>

"""
if 'id="view-communication-ops"' not in html:
    assert sec_anchor in html, "Section anchor missing"
    html = html.replace(sec_anchor, sec_html + sec_anchor, 1)

# 5. JS handlers before async function runCreatorProfileDemoUI() {
js_anchor = "    async function runCreatorProfileDemoUI() {"
js_block = """    async function loadCommunicationOpsOverviewUI() {
      const role = document.getElementById('f108-role-select')?.value || 'SUPER_ADMIN';
      try {
        const [ovRes, histRes] = await Promise.all([
          fetch(`/api/v1/communication-ops/overview?role=${encodeURIComponent(role)}&userId=UI-${role}`),
          fetch(`/api/v1/communication-ops/history?role=${encodeURIComponent(role)}&userId=UI-${role}&channelId=pub-room-valeria&limit=8`)
        ]);
        const ov = await ovRes.json();
        const hist = await histRes.json();
        if (ov.data && ov.data.metrics) {
          const m = ov.data.metrics;
          const elCh = document.getElementById('f108-kpi-channels');
          const elCol = document.getElementById('f108-kpi-colors');
          const elAud = document.getElementById('f108-kpi-audit');
          const elGov = document.getElementById('f108-kpi-gov');
          if (elCh) elCh.textContent = `${m.totalChannels} canales / ${m.wsConnectedClients} WS`;
          if (elCol) elCol.textContent = `${m.rechargeTiers} niveles / ${m.activeColorBenefits} activos`;
          if (elAud) elAud.textContent = `${m.reportedMessages} rep / ${m.auditEntries} aud`;
          if (elGov && ov.data.inheritedGovernance) {
            elGov.textContent = `broadcast_enabled=${ov.data.inheritedGovernance.broadcastEnabled} • ${ov.data.inheritedGovernance.maxResolution}`;
          }
        }
        const listEl = document.getElementById('f108-messages-list');
        if (listEl && hist.data && Array.isArray(hist.data.messages)) {
          listEl.innerHTML = hist.data.messages.slice(-6).map(msg =>
            `<div class="p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between gap-2">` +
            `<div><span class="font-bold" style="color:${msg.nameColorHex}">${msg.senderDisplayName}</span>: <span class="text-slate-200">${msg.content}</span></div>` +
            `<span class="px-2 py-0.5 rounded bg-slate-800 text-emerald-300 font-semibold">${msg.deliveryStatus}</span></div>`
          ).join('') || '<div class="text-slate-500">Sin mensajes aún en el canal público.</div>';
        }
      } catch (e) {
        const term = document.getElementById('f108-demo-terminal');
        if (term) term.textContent = `Error cargando Communication Ops: ${e.message}`;
      }
    }

    async function sendCommunicationOpsMessageUI() {
      const role = document.getElementById('f108-role-select')?.value || 'VIEWER';
      const kind = document.getElementById('f108-channel-kind')?.value || 'PUBLIC_ROOM';
      const content = document.getElementById('f108-msg-input')?.value || 'Hola!';
      const actor = { userId: role === 'MODEL' ? 'model-valeria' : `UI-${role}`, role, studioId: role === 'STUDIO' ? 'studio-aura' : undefined };
      const openRes = await fetch('/api/v1/communication-ops/channels/open', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actor, kind, roomId: 'room-valeria', studioId: 'studio-aura', targetUserId: kind === 'STUDIO_MODEL' ? 'model-valeria' : 'viewer-89-1' })
      });
      const openJson = await openRes.json();
      const channelId = openJson.data?.channelId || 'pub-room-valeria';
      const sendRes = await fetch('/api/v1/communication-ops/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actor, channelId, content, targetLang: 'en' })
      });
      const sendJson = await sendRes.json();
      const term = document.getElementById('f108-demo-terminal');
      if (term) term.textContent = JSON.stringify(sendJson, null, 2);
      await loadCommunicationOpsOverviewUI();
    }

    async function triggerSandboxRechargeUI() {
      const role = document.getElementById('f108-role-select')?.value || 'VIEWER';
      const res = await fetch('/api/v1/communication-ops/recharges/sandbox', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: `UI-${role}`, tokens: 600, status: 'CONFIRMED' })
      });
      const json = await res.json();
      const term = document.getElementById('f108-demo-terminal');
      if (term) term.textContent = JSON.stringify(json, null, 2);
      await loadCommunicationOpsOverviewUI();
    }

    async function runCommunicationOpsCopilotUI() {
      const role = document.getElementById('f108-role-select')?.value || 'SUPER_ADMIN';
      const command = document.getElementById('f108-copilot-cmd')?.value || 'Revisar errores';
      const res = await fetch('/api/v1/communication-ops/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actor: { userId: `UI-${role}`, role }, command })
      });
      const json = await res.json();
      const term = document.getElementById('f108-demo-terminal');
      if (term) term.textContent = JSON.stringify(json, null, 2);
    }

    async function runCommunicationOpsDemoUI() {
      const term = document.getElementById('f108-demo-terminal');
      if (term) term.textContent = 'Ejecutando laboratorio 32/32 de Fase 108...';
      const res = await fetch('/api/v1/communication-ops/demonstration', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });
      const json = await res.json();
      if (term) term.textContent = JSON.stringify(json.data || json, null, 2);
      await loadCommunicationOpsOverviewUI();
    }

"""
if "function loadCommunicationOpsOverviewUI" not in html:
    assert js_anchor in html, "JS anchor missing"
    html = html.replace(js_anchor, js_block + js_anchor, 1)

ps_path.write_text(html, encoding="utf-8")
shutil.copyfile(ps_path, idx_path)
print("INJECT_FASE_108_UI_OK")
