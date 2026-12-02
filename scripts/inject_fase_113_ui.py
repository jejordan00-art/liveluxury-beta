from pathlib import Path
import shutil

ROOT = Path(r"d:/proyectos/webcams")
ps_path = ROOT / "platform_showcase.html"
idx_path = ROOT / "index.html"
html = ps_path.read_text(encoding="utf-8")

opt_anchor = '<option value="media-vault">🔐 Premium Media Vault, PPV &amp; Video Delivery 93.0 (Fase 112)</option>'
opt_new = opt_anchor + '\n          <option value="monetized-messaging">💌 Monetized Private Messaging &amp; Fan Center 94.0 (Fase 113)</option>'
if 'value="monetized-messaging"' not in html:
    assert opt_anchor in html, "Select option anchor missing"
    html = html.replace(opt_anchor, opt_new, 1)

btn_anchor = """          <button id="btn-studio-shortcut-media-vault" onclick="switchView('media-vault'); loadMediaVaultOverviewUI();" class="px-3.5 py-2 rounded-xl bg-amber-700 hover:bg-amber-600 border border-amber-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            🔐 MEDIA VAULT &amp; PPV (93.0)
          </button>"""
btn_new = btn_anchor + """
          <button id="btn-studio-shortcut-monetized-messaging" onclick="switchView('monetized-messaging'); loadMonetizedMessagingOverviewUI();" class="px-3.5 py-2 rounded-xl bg-pink-700 hover:bg-pink-600 border border-pink-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            💌 MENSAJES PPV &amp; FANS (94.0)
          </button>"""
if "btn-studio-shortcut-monetized-messaging" not in html:
    assert btn_anchor in html, "Studio shortcut anchor missing"
    html = html.replace(btn_anchor, btn_new, 1)

tool_anchor = """      if (viewName === 'media-vault' && typeof loadMediaVaultOverviewUI === 'function') {
        loadMediaVaultOverviewUI();
      }"""
tool_new = tool_anchor + """
      if (viewName === 'monetized-messaging' && typeof loadMonetizedMessagingOverviewUI === 'function') {
        loadMonetizedMessagingOverviewUI();
      }"""
if "viewName === 'monetized-messaging'" not in html:
    assert tool_anchor in html, "handlePlatformTool anchor missing"
    html = html.replace(tool_anchor, tool_new, 1)

sec_anchor = "    <!-- FASE 97: ROOM COMMERCE DRAWER ADAPTABLE (COMPATIBLE CON MINI-PLAYER FLOTANTE) -->"
sec_html = """    <!-- FASE 113: MONETIZED PRIVATE MESSAGING, PPV CHAT & FAN RELATIONSHIP CENTER 94.0 -->
    <section id="view-monetized-messaging" class="hidden min-h-screen text-slate-100 p-4 sm:p-6 md:p-8 overflow-x-hidden" style="background: var(--ds-bg-graphite, #0b0d13);">
      <div class="max-w-7xl mx-auto space-y-5">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4 rounded-2xl p-5 border" style="background: var(--ds-surface-elevated, #131722); border-color: var(--ds-border-subtle);">
          <div>
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pink-500/15 border border-pink-400/30 text-pink-300 text-xs font-semibold mb-2">
              FASE 113 • MONETIZED MESSAGING &amp; FAN RELATIONSHIP 94.0
            </div>
            <h2 class="text-2xl md:text-3xl font-black tracking-tight text-white">Mensajería Privada PPV, Bandeja Inteligente y Relación con Fans</h2>
            <p class="text-xs sm:text-sm text-slate-400 mt-1">
              Mensajes privados de pago con precio canónico, respuestas rápidas, etiquetas privadas, promociones con respeto a bloqueos y privacidad total.
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <select id="f113-role-select" onchange="loadMonetizedMessagingOverviewUI()" class="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-semibold text-white">
              <option value="VIEWER">VIEWER</option>
              <option value="MODEL">MODEL</option>
              <option value="STUDIO">STUDIO</option>
              <option value="MODERATOR">MODERATOR</option>
              <option value="ADMIN">ADMIN</option>
              <option value="SUPER_ADMIN">SUPER_ADMIN</option>
            </select>
            <button id="f113-btn-run-demo" onclick="runMonetizedMessagingDemoUI()" class="px-4 py-2 rounded-xl bg-pink-600 hover:bg-pink-500 text-xs font-bold text-white shadow cursor-pointer">
              ▶ Ejecutar Lab 12/12
            </button>
          </div>
        </div>

        <div id="f113-kpi-grid" class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div class="rounded-xl p-4 border" style="background: var(--ds-surface-elevated, #131722); border-color: var(--ds-border-subtle);">
            <div class="text-xs text-slate-400">Conversaciones / Mensajes</div>
            <div id="f113-kpi-msgs" class="text-xl font-black text-white mt-1">--</div>
          </div>
          <div class="rounded-xl p-4 border" style="background: var(--ds-surface-elevated, #131722); border-color: var(--ds-border-subtle);">
            <div class="text-xs text-slate-400">Compras PPV Mensajes</div>
            <div id="f113-kpi-ppv" class="text-xl font-black text-pink-300 mt-1">--</div>
          </div>
          <div class="rounded-xl p-4 border" style="background: var(--ds-surface-elevated, #131722); border-color: var(--ds-border-subtle);">
            <div class="text-xs text-slate-400">Respuestas Rápidas</div>
            <div id="f113-kpi-qr" class="text-xl font-black text-amber-300 mt-1">--</div>
          </div>
          <div class="rounded-xl p-4 border" style="background: var(--ds-surface-elevated, #131722); border-color: var(--ds-border-subtle);">
            <div class="text-xs text-slate-400">Política Emisión</div>
            <div id="f113-kpi-gov" class="text-xs font-bold text-emerald-300 mt-2 break-words">broadcastEnabled=false • 1080p</div>
          </div>
        </div>

        <!-- 3-Column Inbox / Active Chat / Fan CRM & Lab -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div class="lg:col-span-3 rounded-2xl p-4 border space-y-3" style="background: var(--ds-surface-elevated, #131722); border-color: var(--ds-border-subtle);">
            <h3 class="text-sm font-bold text-white">Bandeja Profesional</h3>
            <div id="f113-inbox-list" class="space-y-2 text-xs"></div>
          </div>
          <div class="lg:col-span-5 rounded-2xl p-4 border space-y-3" style="background: var(--ds-surface-elevated, #131722); border-color: var(--ds-border-subtle);">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h3 class="text-sm font-bold text-white">Conversación Privada &amp; PPV</h3>
              <button id="f113-btn-unlock-ppv" onclick="unlockPpvMessage113UI()" class="px-3 py-1.5 rounded-lg bg-pink-600 hover:bg-pink-500 text-xs font-bold text-white cursor-pointer">
                🔓 Desbloquear PPV (350)
              </button>
            </div>
            <div id="f113-chat-thread" class="space-y-2 max-h-56 overflow-y-auto text-xs"></div>
            <div class="flex gap-2">
              <input id="f113-msg-text" type="text" value="Hola! Me encantó tu set editorial" class="flex-1 px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white" />
              <button id="f113-btn-send" onclick="sendPrivateMsg113UI()" class="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white cursor-pointer">
                Enviar
              </button>
            </div>
          </div>
          <div class="lg:col-span-4 rounded-2xl p-4 border space-y-3" style="background: var(--ds-surface-elevated, #131722); border-color: var(--ds-border-subtle);">
            <h3 class="text-sm font-bold text-white">Fan Relationship &amp; Lab 12/12</h3>
            <pre id="f113-demo-terminal" class="bg-slate-950 border border-slate-800 rounded-xl p-3 text-[11px] leading-relaxed text-pink-300 overflow-x-auto max-h-64 overflow-y-auto whitespace-pre-wrap break-words">Listo para ejecutar Monetized Messaging 94.0...</pre>
          </div>
        </div>
      </div>
    </section>

"""
if 'id="view-monetized-messaging"' not in html:
    assert sec_anchor in html, "Section anchor missing"
    html = html.replace(sec_anchor, sec_html + sec_anchor, 1)

js_anchor = "    async function runCreatorProfileDemoUI() {"
js_block = """    async function loadMonetizedMessagingOverviewUI() {
      const role = document.getElementById('f113-role-select')?.value || 'VIEWER';
      const uid = role === 'MODEL' ? 'model-valeria' : `UI-${role}`;
      try {
        const [ovRes, inbRes, msgRes] = await Promise.all([
          fetch(`/api/v1/monetized-messaging/overview?role=${encodeURIComponent(role)}&userId=${encodeURIComponent(uid)}`),
          fetch(`/api/v1/monetized-messaging/inbox?role=${encodeURIComponent(role)}&userId=${encodeURIComponent(uid)}`),
          fetch(`/api/v1/monetized-messaging/messages?conversationId=conv-113-valeria-viewer&role=${encodeURIComponent(role)}&userId=${encodeURIComponent(uid)}`)
        ]);
        const ov = await ovRes.json();
        const inb = await inbRes.json();
        const msgs = await msgRes.json();
        if (ov.data && ov.data.metrics) {
          const m = ov.data.metrics;
          const elM = document.getElementById('f113-kpi-msgs');
          const elP = document.getElementById('f113-kpi-ppv');
          const elQ = document.getElementById('f113-kpi-qr');
          if (elM) elM.textContent = `${m.conversations} / ${m.messages}`;
          if (elP) elP.textContent = String(m.ppvPurchases);
          if (elQ) elQ.textContent = String(m.quickReplies);
        }
        const inbEl = document.getElementById('f113-inbox-list');
        if (inbEl) {
          inbEl.innerHTML = Array.isArray(inb.data) && inb.data.length
            ? inb.data.map(c => `<div class="p-2.5 rounded-lg bg-slate-950 border border-slate-800"><div class="font-bold text-pink-300">${c.creatorId} ↔ ${c.fanId}</div><div class="text-[10px] text-slate-400">${(c.labels || []).join(', ')}</div></div>`).join('')
            : '<div class="text-slate-500">Sin acceso a conversaciones privadas para este rol.</div>';
        }
        const threadEl = document.getElementById('f113-chat-thread');
        if (threadEl) {
          threadEl.innerHTML = Array.isArray(msgs.data)
            ? msgs.data.map(m => `<div class="p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between gap-2"><div><span class="font-bold text-white">${m.senderId}</span>: <span class="text-slate-300">${m.text}</span></div><span class="px-2 py-0.5 rounded text-[10px] font-bold ${m.unlocked ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'}">${m.unlocked ? 'DESBLOQUEADO' : 'PPV'}</span></div>`).join('')
            : `<div class="text-amber-300">${msgs.message || 'Acceso restringido'}</div>`;
        }
      } catch (e) {
        const term = document.getElementById('f113-demo-terminal');
        if (term) term.textContent = `Error: ${e.message}`;
      }
    }

    async function unlockPpvMessage113UI() {
      const role = document.getElementById('f113-role-select')?.value || 'VIEWER';
      const uid = `UI-${role}`;
      await fetch('/api/v1/monetized-messaging/wallet/sandbox-credit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ buyerId: uid, tokens: 500 })
      });
      const res = await fetch('/api/v1/monetized-messaging/ppv/purchase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actor: { userId: uid, role, isAgeVerified18: true }, messageId: 'pmsg-113-001', confirmed: true, idempotencyKey: `ui-mpur-${uid}-${Date.now()}` })
      });
      const json = await res.json();
      const term = document.getElementById('f113-demo-terminal');
      if (term) term.textContent = JSON.stringify(json, null, 2);
      await loadMonetizedMessagingOverviewUI();
    }

    async function sendPrivateMsg113UI() {
      const role = document.getElementById('f113-role-select')?.value || 'VIEWER';
      const uid = role === 'MODEL' ? 'model-valeria' : `UI-${role}`;
      const recipientId = role === 'MODEL' ? 'UI-VIEWER' : 'model-valeria';
      const text = document.getElementById('f113-msg-text')?.value || 'Hola!';
      const res = await fetch('/api/v1/monetized-messaging/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actor: { userId: uid, role, isAgeVerified18: true }, conversationId: 'conv-113-valeria-viewer', recipientId, text })
      });
      const json = await res.json();
      const term = document.getElementById('f113-demo-terminal');
      if (term) term.textContent = JSON.stringify(json, null, 2);
      await loadMonetizedMessagingOverviewUI();
    }

    async function runMonetizedMessagingDemoUI() {
      const term = document.getElementById('f113-demo-terminal');
      if (term) term.textContent = 'Ejecutando laboratorio 12/12 de Fase 113...';
      const res = await fetch('/api/v1/monetized-messaging/demonstration', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });
      const json = await res.json();
      if (term) term.textContent = JSON.stringify(json.data || json, null, 2);
      await loadMonetizedMessagingOverviewUI();
    }

"""
if "function loadMonetizedMessagingOverviewUI" not in html:
    assert js_anchor in html, "JS anchor missing"
    html = html.replace(js_anchor, js_block + js_anchor, 1)

ps_path.write_text(html, encoding="utf-8")
shutil.copyfile(ps_path, idx_path)
print("INJECT_FASE_113_UI_OK")
