from pathlib import Path

SHOWCASE_PATH = Path("d:/proyectos/webcams/platform_showcase.html")
INDEX_PATH = Path("d:/proyectos/webcams/index.html")

html = SHOWCASE_PATH.read_text(encoding="utf-8")

# 1. Option in selector
OPT_ANCHOR = '<option value="creator-broadcast-125">🎥 Creator Studio, OBS &amp; Broadcast 106.0 (Fase 125)</option>'
OPT_NEW = OPT_ANCHOR + '\n              <option value="fan-engagement-127">💎 Smart Fan Engagement &amp; Monetization 108.0 (Fase 127)</option>'
if 'value="fan-engagement-127"' not in html:
    assert OPT_ANCHOR in html, "OPT_ANCHOR not found"
    html = html.replace(OPT_ANCHOR, OPT_NEW, 1)

# 2. Studio shortcut button
BTN_ANCHOR = """          <button id="btn-studio-shortcut-creator-broadcast-125" onclick="switchView('creator-broadcast-125'); loadCreatorBroadcast125OverviewUI();" class="px-3.5 py-2 rounded-xl bg-fuchsia-700 hover:bg-fuchsia-600 border border-fuchsia-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            🎥 Studio 106.0
          </button>"""
BTN_NEW = BTN_ANCHOR + """
          <button id="btn-studio-shortcut-fan-engagement-127" onclick="switchView('fan-engagement-127'); loadFanEngagement127OverviewUI();" class="px-3.5 py-2 rounded-xl bg-[#4385F5] hover:bg-blue-500 border border-blue-300/40 text-[#F4F7FC] font-bold text-xs shadow transition cursor-pointer">
            💎 Engagement 108.0
          </button>"""
if 'btn-studio-shortcut-fan-engagement-127' not in html:
    assert BTN_ANCHOR in html, "BTN_ANCHOR not found"
    html = html.replace(BTN_ANCHOR, BTN_NEW, 1)

# 3. switchView hook
HOOK_ANCHOR = """      if (viewName === 'creator-broadcast-125' && typeof loadCreatorBroadcast125OverviewUI === 'function') {
        loadCreatorBroadcast125OverviewUI();
      }"""
HOOK_NEW = HOOK_ANCHOR + """
      if (viewName === 'fan-engagement-127' && typeof loadFanEngagement127OverviewUI === 'function') {
        loadFanEngagement127OverviewUI();
      }"""
if "viewName === 'fan-engagement-127'" not in html:
    assert HOOK_ANCHOR in html, "HOOK_ANCHOR not found"
    html = html.replace(HOOK_ANCHOR, HOOK_NEW, 1)

# 4. Section #view-fan-engagement-127
SEC_ANCHOR = "    <!-- FASE 97: ROOM COMMERCE DRAWER ADAPTABLE (COMPATIBLE CON MINI-PLAYER FLOTANTE) -->"
SEC_NEW = """    <!-- FASE 127: SMART FAN ENGAGEMENT, MONETIZATION & PREMIUM UX 108.0 -->
    <section id="view-fan-engagement-127" class="hidden max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div class="rounded-3xl border border-[#4385F5]/30 bg-[#1B2638] p-6 shadow-2xl">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-[#4385F5]/20 text-[#4385F5] border border-[#4385F5]/40">
              FASE 127 · SMART FAN ENGAGEMENT &amp; MONETIZATION 108.0
            </span>
            <h2 class="text-2xl sm:text-3xl font-black text-[#F4F7FC] mt-2">
              💎 Interacción Inteligente, Metas &amp; Beneficios Sandbox
            </h2>
            <p class="text-sm text-[#B8C5D8] mt-1">
              Metas verificadas desde ledger, propinas sandbox sin duplicados, beneficios y campañas legítimas por rol.
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <select id="f127-role-select" onchange="loadFanEngagement127OverviewUI()" class="rounded-xl bg-[#243149] border border-slate-700 text-xs text-[#F4F7FC] px-3 py-2">
              <option value="MODEL">MODEL (Creadora)</option>
              <option value="STUDIO">STUDIO (Delegado)</option>
              <option value="VIEWER">VIEWER (Espectador)</option>
              <option value="MODERATOR">MODERATOR (Seguridad)</option>
              <option value="ADMIN">ADMIN (Operaciones)</option>
              <option value="SUPER_ADMIN">SUPER_ADMIN (Gobierno)</option>
            </select>
            <button id="f127-btn-refresh" onclick="loadFanEngagement127OverviewUI()" class="px-4 py-2 rounded-xl bg-[#4385F5] hover:bg-blue-500 text-[#F4F7FC] text-xs font-bold cursor-pointer">
              🔄 Actualizar
            </button>
          </div>
        </div>

        <div class="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div class="rounded-2xl bg-[#243149] p-3">
            <div class="text-[#B8C5D8]">Modo Financiero</div>
            <div id="f127-stat-money" class="text-sm font-bold text-[#35C98C] mt-0.5">SANDBOX ONLY</div>
          </div>
          <div class="rounded-2xl bg-[#243149] p-3">
            <div class="text-[#B8C5D8]">Meta Activa</div>
            <div id="f127-stat-goal" class="text-sm font-bold text-[#29C7B8] mt-0.5">0 / 500</div>
          </div>
          <div class="rounded-2xl bg-[#243149] p-3">
            <div class="text-[#B8C5D8]">Propinas Confirmadas</div>
            <div id="f127-stat-tips" class="text-sm font-bold text-[#F4F7FC] mt-0.5">0</div>
          </div>
          <div class="rounded-2xl bg-[#243149] p-3">
            <div class="text-[#B8C5D8]">Campañas Activas</div>
            <div id="f127-stat-campaigns" class="text-sm font-bold text-[#8765E8] mt-0.5">0</div>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div class="rounded-3xl bg-[#1B2638] border border-slate-800 p-5 space-y-3">
          <h3 class="text-sm font-bold text-[#F4F7FC]">🎯 Meta de Tokens &amp; Propinas Sandbox</h3>
          <input id="f127-goal-title" type="text" placeholder="Título de meta..." class="w-full rounded-xl bg-[#101827] border border-slate-700 px-3 py-2 text-xs text-[#F4F7FC]" />
          <div class="flex gap-2">
            <input id="f127-goal-target" type="number" value="300" class="w-1/2 rounded-xl bg-[#101827] border border-slate-700 px-3 py-2 text-xs text-[#F4F7FC]" />
            <button id="f127-btn-create-goal" onclick="createFanEngagement127GoalUI()" class="w-1/2 px-3 py-2 rounded-xl bg-[#35C98C] text-[#101827] text-xs font-bold cursor-pointer">+ Crear Meta</button>
          </div>
          <div class="pt-2 border-t border-slate-800 flex gap-2">
            <button id="f127-btn-tip-ok" onclick="sendFanEngagement127TipUI(true)" class="w-1/2 px-3 py-2 rounded-xl bg-[#4385F5] text-[#F4F7FC] text-xs font-bold cursor-pointer">💎 Propina +50</button>
            <button id="f127-btn-tip-fake" onclick="sendFanEngagement127TipUI(false)" class="w-1/2 px-3 py-2 rounded-xl bg-[#F27785]/20 border border-[#F27785]/40 text-[#F27785] text-xs font-bold cursor-pointer">🚫 Falsa (422)</button>
          </div>
        </div>

        <div class="rounded-3xl bg-[#1B2638] border border-slate-800 p-5 space-y-3">
          <h3 class="text-sm font-bold text-[#F4F7FC]">🌟 Espectador: Seguir, PPV &amp; Campañas</h3>
          <div class="flex gap-2">
            <button id="f127-btn-follow" onclick="toggleFanEngagement127FollowUI()" class="w-1/2 px-3 py-2 rounded-xl bg-[#29C7B8] text-[#101827] text-xs font-bold cursor-pointer">⭐ Seguir &amp; Favorito</button>
            <button id="f127-btn-ppv-deny" onclick="checkFanEngagement127PpvUI()" class="w-1/2 px-3 py-2 rounded-xl bg-[#243149] text-[#F5BE62] text-xs font-bold cursor-pointer">🔒 Probar PPV (403)</button>
          </div>
          <button id="f127-btn-campaign" onclick="createFanEngagement127CampaignUI()" class="w-full px-3 py-2 rounded-xl bg-[#8765E8] text-[#F4F7FC] text-xs font-bold cursor-pointer">📣 Crear Campaña Programada</button>
          <button id="f127-btn-analytics" onclick="loadFanEngagement127AnalyticsUI()" class="w-full px-3 py-2 rounded-xl bg-[#243149] text-[#F4F7FC] text-xs font-bold cursor-pointer">📊 Ver Analítica Real</button>
        </div>

        <div class="rounded-3xl bg-[#1B2638] border border-slate-800 p-5 space-y-3">
          <h3 class="text-sm font-bold text-[#F4F7FC]">🛡️ Auditoría &amp; Resultado</h3>
          <pre id="f127-output-log" class="text-[11px] text-[#35C98C] bg-[#101827] border border-slate-800 rounded-xl p-3 max-h-52 overflow-auto whitespace-pre-wrap">Listo para Fan Engagement 108.0.</pre>
        </div>
      </div>
    </section>

""" + SEC_ANCHOR

if 'id="view-fan-engagement-127"' not in html:
    assert SEC_ANCHOR in html, "SEC_ANCHOR not found"
    html = html.replace(SEC_ANCHOR, SEC_NEW, 1)

# 5. JS functions
JS_ANCHOR = "    async function loadInfraStreamingOverviewUI() {"
JS_127 = """    function f127Actor() {
      const roleEl = document.getElementById('f127-role-select');
      const role = roleEl ? roleEl.value : 'MODEL';
      return {
        role,
        userId: role === 'MODEL' ? 'model-camila-125' : `user-${role.toLowerCase()}-127`,
        modelId: 'model-camila-125',
      };
    }

    function f127Log(title, payload) {
      const el = document.getElementById('f127-output-log');
      if (el) el.textContent = `[${title}]\\n` + JSON.stringify(payload, null, 2);
    }

    async function loadFanEngagement127OverviewUI() {
      const actor = f127Actor();
      const res = await fetch(`/api/v1/fan-engagement-127/overview?role=${encodeURIComponent(actor.role)}&userId=${encodeURIComponent(actor.userId)}&modelId=${encodeURIComponent(actor.modelId)}`);
      const json = await res.json();
      const d = json.data || {};
      const gEl = document.getElementById('f127-stat-goal');
      const tEl = document.getElementById('f127-stat-tips');
      const cEl = document.getElementById('f127-stat-campaigns');
      const activeGoal = Array.isArray(d.goals) ? d.goals[0] : null;
      if (gEl && activeGoal) gEl.textContent = `${activeGoal.currentTokens} / ${activeGoal.targetTokens}`;
      if (tEl) tEl.textContent = String((d.recentConfirmedTips || []).length);
      if (cEl) cEl.textContent = String((d.campaigns || []).length);
      f127Log('OVERVIEW_127', json);
    }

    async function createFanEngagement127GoalUI() {
      const actor = f127Actor();
      const title = (document.getElementById('f127-goal-title')?.value || 'Meta 108.0').trim();
      const targetTokens = Number(document.getElementById('f127-goal-target')?.value || 300);
      const res = await fetch('/api/v1/fan-engagement-127/goals/create', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...actor, title, targetTokens }),
      });
      f127Log('CREATE_GOAL', await res.json());
      if (res.ok) loadFanEngagement127OverviewUI();
    }

    async function sendFanEngagement127TipUI(confirmed) {
      const actor = f127Actor();
      const txId = confirmed ? `tx-ui-127-${Date.now()}` : 'tx-unconfirmed';
      const res = await fetch('/api/v1/fan-engagement-127/tips/sandbox', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...actor, role: 'VIEWER', userId: 'viewer-ui-127', txId, confirmed, amountTokens: 50 }),
      });
      f127Log(confirmed ? 'TIP_OK' : 'TIP_REJECTED_422', await res.json());
      if (res.ok) loadFanEngagement127OverviewUI();
    }

    async function toggleFanEngagement127FollowUI() {
      const res = await fetch('/api/v1/fan-engagement-127/viewer/follow-favorite', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ role: 'VIEWER', userId: 'viewer-ui-127', modelId: 'model-camila-125', follow: true, favorite: true }),
      });
      f127Log('FOLLOW_FAVORITE', await res.json());
    }

    async function checkFanEngagement127PpvUI() {
      const res = await fetch('/api/v1/fan-engagement-127/viewer/ppv', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ role: 'VIEWER', userId: 'viewer-ui-127', itemId: 'ppv-locked-127' }),
      });
      f127Log('PPV_GUARD_403', await res.json());
    }

    async function createFanEngagement127CampaignUI() {
      const actor = f127Actor();
      const res = await fetch('/api/v1/fan-engagement-127/campaigns/create', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...actor, title: 'Noche VIP 108.0', kind: 'SCHEDULED_EVENT', description: 'Evento programado sin urgencia falsa' }),
      });
      f127Log('CREATE_CAMPAIGN', await res.json());
      if (res.ok) loadFanEngagement127OverviewUI();
    }

    async function loadFanEngagement127AnalyticsUI() {
      const actor = f127Actor();
      const res = await fetch(`/api/v1/fan-engagement-127/analytics?role=${encodeURIComponent(actor.role)}&userId=${encodeURIComponent(actor.userId)}&modelId=${encodeURIComponent(actor.modelId)}`);
      f127Log('ANALYTICS', await res.json());
    }

""" + JS_ANCHOR

if "async function loadFanEngagement127OverviewUI" not in html:
    assert JS_ANCHOR in html, "JS_ANCHOR not found"
    html = html.replace(JS_ANCHOR, JS_127, 1)

SHOWCASE_PATH.write_text(html, encoding="utf-8")
INDEX_PATH.write_text(html, encoding="utf-8")
print("Patched platform_showcase.html and synced index.html for Fase 127.")
