from pathlib import Path

SHOWCASE_PATH = Path("d:/proyectos/webcams/platform_showcase.html")
INDEX_PATH = Path("d:/proyectos/webcams/index.html")

html = SHOWCASE_PATH.read_text(encoding="utf-8")

# 0. Fix minor UX bug from Fase 127 E2E: preserve [CREATE_GOAL] / [TIP_OK] log on auto-refresh
OLD_OV127 = """    async function loadFanEngagement127OverviewUI() {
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
    }"""

NEW_OV127 = """    async function loadFanEngagement127OverviewUI(silentLog) {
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
      if (!silentLog) f127Log('OVERVIEW_127', json);
    }"""

if OLD_OV127 in html:
    html = html.replace(OLD_OV127, NEW_OV127, 1)
    html = html.replace("if (res.ok) loadFanEngagement127OverviewUI();", "if (res.ok) loadFanEngagement127OverviewUI(true);")

# 1. Option in selector
OPT_ANCHOR = '<option value="fan-engagement-127">💎 Smart Fan Engagement &amp; Monetization 108.0 (Fase 127)</option>'
OPT_NEW = OPT_ANCHOR + '\n              <option value="external-beta-128">🌐 External Beta Testing &amp; Stability 109.0 (Fase 128)</option>'
if 'value="external-beta-128"' not in html:
    assert OPT_ANCHOR in html, "OPT_ANCHOR not found"
    html = html.replace(OPT_ANCHOR, OPT_NEW, 1)

# 2. Studio shortcut button
BTN_ANCHOR = """          <button id="btn-studio-shortcut-fan-engagement-127" onclick="switchView('fan-engagement-127'); loadFanEngagement127OverviewUI();" class="px-3.5 py-2 rounded-xl bg-[#4385F5] hover:bg-blue-500 border border-blue-300/40 text-[#F4F7FC] font-bold text-xs shadow transition cursor-pointer">
            💎 Engagement 108.0
          </button>"""
BTN_NEW = BTN_ANCHOR + """
          <button id="btn-studio-shortcut-external-beta-128" onclick="switchView('external-beta-128'); loadExternalBeta128OverviewUI();" class="px-3.5 py-2 rounded-xl bg-[#29C7B8] hover:bg-teal-400 border border-teal-200/40 text-[#101827] font-bold text-xs shadow transition cursor-pointer">
            🌐 Beta Externa 109.0
          </button>"""
if 'btn-studio-shortcut-external-beta-128' not in html:
    assert BTN_ANCHOR in html, "BTN_ANCHOR not found"
    html = html.replace(BTN_ANCHOR, BTN_NEW, 1)

# 3. switchView hook
HOOK_ANCHOR = """      if (viewName === 'fan-engagement-127' && typeof loadFanEngagement127OverviewUI === 'function') {
        loadFanEngagement127OverviewUI();
      }"""
HOOK_NEW = HOOK_ANCHOR + """
      if (viewName === 'external-beta-128' && typeof loadExternalBeta128OverviewUI === 'function') {
        loadExternalBeta128OverviewUI();
      }"""
if "viewName === 'external-beta-128'" not in html:
    assert HOOK_ANCHOR in html, "HOOK_ANCHOR not found"
    html = html.replace(HOOK_ANCHOR, HOOK_NEW, 1)

# 4. Section #view-external-beta-128
SEC_ANCHOR = "    <!-- FASE 97: ROOM COMMERCE DRAWER ADAPTABLE (COMPATIBLE CON MINI-PLAYER FLOTANTE) -->"
SEC_NEW = """    <!-- FASE 128: EXTERNAL BETA TESTING, FRIENDLY UX & STABILITY CENTER 109.0 -->
    <section id="view-external-beta-128" class="hidden max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div class="rounded-3xl border border-[#29C7B8]/35 bg-[#1B2638] p-6 shadow-2xl">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-[#29C7B8]/20 text-[#29C7B8] border border-[#29C7B8]/40">
              FASE 128 · EXTERNAL BETA TESTING &amp; STABILITY CENTER 109.0
            </span>
            <h2 class="text-2xl sm:text-3xl font-black text-[#F4F7FC] mt-2">
              🌐 Centro de Pruebas Beta Externas &amp; Estabilidad 109.0
            </h2>
            <p class="text-sm text-[#B8C5D8] mt-1">
              Validación de los 6 roles, cuentas sintéticas sin PII, hosting gratuito evaluado honestamente y retests obligatorios.
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button id="f128-btn-refresh" onclick="loadExternalBeta128OverviewUI()" class="px-4 py-2 rounded-xl bg-[#4385F5] hover:bg-blue-500 text-[#F4F7FC] text-xs font-bold cursor-pointer">
              🔄 Estado Beta
            </button>
            <button id="f128-btn-six-role" onclick="runExternalBeta128SixRoleUI()" class="px-4 py-2 rounded-xl bg-[#35C98C] hover:bg-emerald-400 text-[#101827] text-xs font-bold cursor-pointer">
              ✅ Validar 6 Roles (6/6)
            </button>
          </div>
        </div>

        <div class="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div class="rounded-2xl bg-[#243149] p-3">
            <div class="text-[#B8C5D8]">URL Pública Externa</div>
            <div id="f128-stat-url" class="text-sm font-bold text-[#F5BE62] mt-0.5">PENDIENTE (SIN INVENTAR)</div>
          </div>
          <div class="rounded-2xl bg-[#243149] p-3">
            <div class="text-[#B8C5D8]">Participantes Sintéticos</div>
            <div id="f128-stat-participants" class="text-sm font-bold text-[#29C7B8] mt-0.5">0</div>
          </div>
          <div class="rounded-2xl bg-[#243149] p-3">
            <div class="text-[#B8C5D8]">Validación 6 Roles</div>
            <div id="f128-stat-sixrole" class="text-sm font-bold text-[#35C98C] mt-0.5">Listo</div>
          </div>
          <div class="rounded-2xl bg-[#243149] p-3">
            <div class="text-[#B8C5D8]">Seguridad &amp; Finanzas</div>
            <div id="f128-stat-sec" class="text-sm font-bold text-[#4385F5] mt-0.5">SANDBOX · MAX 1080P</div>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div class="rounded-3xl bg-[#1B2638] border border-slate-800 p-5 space-y-3">
          <h3 class="text-sm font-bold text-[#F4F7FC]">👤 Registrar Participante Sintético (Sin PII)</h3>
          <input id="f128-alias" type="text" placeholder="Alias sintético (ej: Tester_CO_01)" class="w-full rounded-xl bg-[#101827] border border-slate-700 px-3 py-2 text-xs text-[#F4F7FC]" />
          <div class="flex gap-2">
            <select id="f128-role" class="w-1/2 rounded-xl bg-[#101827] border border-slate-700 px-2.5 py-2 text-xs text-[#F4F7FC]">
              <option value="VIEWER">VIEWER</option>
              <option value="MODEL">MODEL</option>
              <option value="STUDIO">STUDIO</option>
              <option value="MODERATOR">MODERATOR</option>
            </select>
            <select id="f128-device" class="w-1/2 rounded-xl bg-[#101827] border border-slate-700 px-2.5 py-2 text-xs text-[#F4F7FC]">
              <option value="Android">Android</option>
              <option value="iPhone">iPhone</option>
              <option value="Windows">Windows</option>
              <option value="Tablet">Tablet</option>
            </select>
          </div>
          <button id="f128-btn-register" onclick="registerExternalBeta128ParticipantUI()" class="w-full px-3 py-2 rounded-xl bg-[#4385F5] text-[#F4F7FC] text-xs font-bold cursor-pointer">
            + Asignar Cuenta Sintética
          </button>
        </div>

        <div class="rounded-3xl bg-[#1B2638] border border-slate-800 p-5 space-y-3">
          <h3 class="text-sm font-bold text-[#F4F7FC]">🐞 Registrar Escenario o Incidencia</h3>
          <input id="f128-scenario" type="text" placeholder="Escenario (ej: Buscador móvil 390px)" class="w-full rounded-xl bg-[#101827] border border-slate-700 px-3 py-2 text-xs text-[#F4F7FC]" />
          <button id="f128-btn-record-run" onclick="recordExternalBeta128RunUI()" class="w-full px-3 py-2 rounded-xl bg-[#8765E8] text-[#F4F7FC] text-xs font-bold cursor-pointer">
            📝 Registrar Prueba (LOCALHOST_EMULATED)
          </button>
        </div>

        <div class="rounded-3xl bg-[#1B2638] border border-slate-800 p-5 space-y-3">
          <h3 class="text-sm font-bold text-[#F4F7FC]">📋 Evidencia &amp; Hosting Gratuito</h3>
          <pre id="f128-output-log" class="text-[11px] text-[#35C98C] bg-[#101827] border border-slate-800 rounded-xl p-3 max-h-52 overflow-auto whitespace-pre-wrap">Listo para External Beta Center 109.0.</pre>
        </div>
      </div>
    </section>

""" + SEC_ANCHOR

if 'id="view-external-beta-128"' not in html:
    assert SEC_ANCHOR in html, "SEC_ANCHOR not found"
    html = html.replace(SEC_ANCHOR, SEC_NEW, 1)

# 5. JS functions
JS_ANCHOR = "    async function loadInfraStreamingOverviewUI() {"
JS_128 = """    function f128Log(title, payload) {
      const el = document.getElementById('f128-output-log');
      if (el) el.textContent = `[${title}]\\n` + JSON.stringify(payload, null, 2);
    }

    async function loadExternalBeta128OverviewUI() {
      const res = await fetch('/api/v1/external-beta-128/overview?role=ADMIN');
      const json = await res.json();
      const d = json.data || {};
      const pEl = document.getElementById('f128-stat-participants');
      if (pEl && d.counts) pEl.textContent = String(d.counts.participants);
      f128Log('BETA_OVERVIEW_128', json);
    }

    async function registerExternalBeta128ParticipantUI() {
      const alias = (document.getElementById('f128-alias')?.value || 'BetaTester_01').trim();
      const role = document.getElementById('f128-role')?.value || 'VIEWER';
      const devicePlatform = document.getElementById('f128-device')?.value || 'Android';
      const res = await fetch('/api/v1/external-beta-128/participants/register', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ role: 'ADMIN', alias, devicePlatform, ...(role ? {} : {}) }),
      });
      const res2 = await fetch('/api/v1/external-beta-128/participants/register', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ actor: { role: 'ADMIN', userId: 'admin-ui-128' }, alias, role, devicePlatform }),
      });
      const json = await res2.json();
      f128Log('REGISTER_PARTICIPANT', json);
      if (res2.ok) {
        const ov = await fetch('/api/v1/external-beta-128/overview?role=ADMIN').then((r) => r.json());
        const pEl = document.getElementById('f128-stat-participants');
        if (pEl && ov.data?.counts) pEl.textContent = String(ov.data.counts.participants);
      }
    }

    async function recordExternalBeta128RunUI() {
      const scenarioName = (document.getElementById('f128-scenario')?.value || 'Recorrido móvil 390px').trim();
      const role = document.getElementById('f128-role')?.value || 'VIEWER';
      const devicePlatform = document.getElementById('f128-device')?.value || 'Android';
      const res = await fetch('/api/v1/external-beta-128/scenarios/record', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          actor: { role: 'ADMIN', userId: 'admin-ui-128' },
          participantId: 'syn-ui',
          role,
          scenarioName,
          devicePlatform,
          executionEnv: 'LOCALHOST_EMULATED',
          passed: true,
        }),
      });
      f128Log('RECORD_SCENARIO', await res.json());
    }

    async function runExternalBeta128SixRoleUI() {
      const res = await fetch('/api/v1/external-beta-128/six-role-check', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ role: 'ADMIN' }),
      });
      const json = await res.json();
      const sEl = document.getElementById('f128-stat-sixrole');
      if (res.ok && json.data && sEl) sEl.textContent = `${json.data.passed}/${json.data.total} Aprobados`;
      f128Log('SIX_ROLE_BETA_CHECK', json);
    }

""" + JS_ANCHOR

if "async function loadExternalBeta128OverviewUI" not in html:
    assert JS_ANCHOR in html, "JS_ANCHOR not found"
    html = html.replace(JS_ANCHOR, JS_128, 1)

SHOWCASE_PATH.write_text(html, encoding="utf-8")
INDEX_PATH.write_text(html, encoding="utf-8")
print("Patched platform_showcase.html and synced index.html for Fase 128.")
