from pathlib import Path
import shutil

ROOT = Path(r"d:/proyectos/webcams")
ps_path = ROOT / "platform_showcase.html"
idx_path = ROOT / "index.html"
html = ps_path.read_text(encoding="utf-8")

opt_anchor = '<option value="creator-workspace">🧩 Creator Streaming Workspace &amp; Overlays 91.0 (Fase 110)</option>'
opt_new = opt_anchor + '\n          <option value="creator-social">✨ Creator Subscriptions &amp; Exclusive Social Feed 92.0 (Fase 111)</option>'
if 'value="creator-social"' not in html:
    assert opt_anchor in html, "Select option anchor missing"
    html = html.replace(opt_anchor, opt_new, 1)

btn_anchor = """          <button id="btn-studio-shortcut-creator-workspace" onclick="switchView('creator-workspace'); loadCreatorWorkspaceOverviewUI();" class="px-3.5 py-2 rounded-xl bg-indigo-700 hover:bg-indigo-600 border border-indigo-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            🧩 WORKSPACE &amp; OVERLAYS (91.0)
          </button>"""
btn_new = btn_anchor + """
          <button id="btn-studio-shortcut-creator-social" onclick="switchView('creator-social'); loadCreatorSocialOverviewUI();" class="px-3.5 py-2 rounded-xl bg-violet-700 hover:bg-violet-600 border border-violet-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            ✨ SUSCRIPCIONES &amp; FEED (92.0)
          </button>"""
if "btn-studio-shortcut-creator-social" not in html:
    assert btn_anchor in html, "Studio shortcut anchor missing"
    html = html.replace(btn_anchor, btn_new, 1)

tool_anchor = """      if (viewName === 'creator-workspace' && typeof loadCreatorWorkspaceOverviewUI === 'function') {
        loadCreatorWorkspaceOverviewUI();
      }"""
tool_new = tool_anchor + """
      if (viewName === 'creator-social' && typeof loadCreatorSocialOverviewUI === 'function') {
        loadCreatorSocialOverviewUI();
      }"""
if "viewName === 'creator-social'" not in html:
    assert tool_anchor in html, "handlePlatformTool anchor missing"
    html = html.replace(tool_anchor, tool_new, 1)

sec_anchor = "    <!-- FASE 97: ROOM COMMERCE DRAWER ADAPTABLE (COMPATIBLE CON MINI-PLAYER FLOTANTE) -->"
sec_html = """    <!-- FASE 111: CREATOR SUBSCRIPTION, EXCLUSIVE CONTENT & SOCIAL FEED 92.0 -->
    <section id="view-creator-social" class="hidden min-h-screen text-slate-100 p-4 sm:p-6 md:p-8 overflow-x-hidden" style="background: var(--ds-bg-graphite, #0b0d13);">
      <div class="max-w-7xl mx-auto space-y-6">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4 rounded-2xl p-5 border" style="background: var(--ds-surface-elevated, #131722); border-color: var(--ds-border-subtle);">
          <div>
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/15 border border-violet-400/30 text-violet-300 text-xs font-semibold mb-2">
              FASE 111 • CREATOR SUBSCRIPTIONS &amp; EXCLUSIVE SOCIAL FEED 92.0
            </div>
            <h2 id="f111-creator-name" class="text-2xl md:text-3xl font-black tracking-tight text-white">Valeria Luxe • Perfil Social y Sala Unificados</h2>
            <p id="f111-creator-bio" class="text-xs sm:text-sm text-slate-400 mt-1">
              Suscripciones VIP, publicaciones públicas/seguidores/suscriptores/PPV, bóveda privada con URLs firmadas y sala webcam unificada (emisión deshabilitada).
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <select id="f111-role-select" onchange="loadCreatorSocialOverviewUI()" class="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-semibold text-white">
              <option value="VIEWER">VIEWER</option>
              <option value="MODEL">MODEL</option>
              <option value="STUDIO">STUDIO</option>
              <option value="MODERATOR">MODERATOR</option>
              <option value="ADMIN">ADMIN</option>
              <option value="SUPER_ADMIN">SUPER_ADMIN</option>
            </select>
            <button id="f111-btn-run-demo" onclick="runCreatorSocialDemoUI()" class="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-xs font-bold text-white shadow cursor-pointer">
              ▶ Ejecutar Lab 12/12
            </button>
          </div>
        </div>

        <div id="f111-kpi-grid" class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div class="rounded-xl p-4 border" style="background: var(--ds-surface-elevated, #131722); border-color: var(--ds-border-subtle);">
            <div class="text-xs text-slate-400">Seguidores / Suscriptores</div>
            <div id="f111-kpi-audience" class="text-xl font-black text-white mt-1">--</div>
          </div>
          <div class="rounded-xl p-4 border" style="background: var(--ds-surface-elevated, #131722); border-color: var(--ds-border-subtle);">
            <div class="text-xs text-slate-400">Publicaciones / Planes</div>
            <div id="f111-kpi-posts" class="text-xl font-black text-violet-300 mt-1">--</div>
          </div>
          <div class="rounded-xl p-4 border" style="background: var(--ds-surface-elevated, #131722); border-color: var(--ds-border-subtle);">
            <div class="text-xs text-slate-400">Compras Sandbox</div>
            <div id="f111-kpi-purchases" class="text-xl font-black text-amber-300 mt-1">--</div>
          </div>
          <div class="rounded-xl p-4 border" style="background: var(--ds-surface-elevated, #131722); border-color: var(--ds-border-subtle);">
            <div class="text-xs text-slate-400">Sala Webcam</div>
            <div id="f111-kpi-webcam" class="text-xs font-bold text-emerald-300 mt-2 break-words">OFFLINE • broadcastEnabled=false</div>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div class="rounded-2xl p-5 border space-y-4" style="background: var(--ds-surface-elevated, #131722); border-color: var(--ds-border-subtle);">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h3 class="text-base font-bold text-white">Muro Social &amp; Contenido Exclusivo</h3>
              <div class="flex flex-wrap gap-1.5">
                <button id="f111-btn-follow" onclick="followCreator111UI()" class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold text-white cursor-pointer">
                  + Seguir (Gratis)
                </button>
                <button id="f111-btn-subscribe" onclick="subscribeSandbox111UI()" class="px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-bold text-white cursor-pointer">
                  💎 Suscribirme (500 Sandbox)
                </button>
              </div>
            </div>
            <div class="flex flex-col sm:flex-row gap-2">
              <input id="f111-post-text" type="text" value="Nueva sesión editorial para mis seguidores" class="flex-1 px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white" />
              <select id="f111-post-vis" class="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white">
                <option value="PUBLIC">PUBLIC</option>
                <option value="FOLLOWERS">FOLLOWERS</option>
                <option value="SUBSCRIBERS">SUBSCRIBERS</option>
                <option value="PAY_PER_VIEW">PAY_PER_VIEW</option>
              </select>
              <button id="f111-btn-create-post" onclick="createPost111UI()" class="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white cursor-pointer">
                Publicar
              </button>
            </div>
            <div id="f111-feed-list" class="space-y-2.5 max-h-64 overflow-y-auto text-xs"></div>
          </div>

          <div class="rounded-2xl p-5 border space-y-4" style="background: var(--ds-surface-elevated, #131722); border-color: var(--ds-border-subtle);">
            <h3 class="text-base font-bold text-white">Resultado de Seguridad, Entidad &amp; Lab 12/12</h3>
            <pre id="f111-demo-terminal" class="bg-slate-950 border border-slate-800 rounded-xl p-3 text-[11px] leading-relaxed text-violet-300 overflow-x-auto max-h-80 overflow-y-auto whitespace-pre-wrap break-words">Listo para ejecutar Creator Subscriptions &amp; Social Feed 92.0...</pre>
          </div>
        </div>
      </div>
    </section>

"""
if 'id="view-creator-social"' not in html:
    assert sec_anchor in html, "Section anchor missing"
    html = html.replace(sec_anchor, sec_html + sec_anchor, 1)

js_anchor = "    async function runCreatorProfileDemoUI() {"
js_block = """    async function loadCreatorSocialOverviewUI() {
      const role = document.getElementById('f111-role-select')?.value || 'VIEWER';
      const uid = role === 'MODEL' ? 'model-valeria' : `UI-${role}`;
      try {
        const [ovRes, profRes, feedRes] = await Promise.all([
          fetch(`/api/v1/creator-social/overview?role=${encodeURIComponent(role)}&userId=${encodeURIComponent(uid)}`),
          fetch('/api/v1/creator-social/profile?creatorId=model-valeria'),
          fetch(`/api/v1/creator-social/feed?creatorId=model-valeria&role=${encodeURIComponent(role)}&userId=${encodeURIComponent(uid)}`)
        ]);
        const ov = await ovRes.json();
        const prof = await profRes.json();
        const feed = await feedRes.json();
        if (prof.data) {
          const elA = document.getElementById('f111-kpi-audience');
          if (elA) elA.textContent = `${prof.data.followersCount} seg / ${prof.data.subscribersCount} sub`;
        }
        if (ov.data && ov.data.metrics) {
          const m = ov.data.metrics;
          const elP = document.getElementById('f111-kpi-posts');
          const elPur = document.getElementById('f111-kpi-purchases');
          if (elP) elP.textContent = `${m.posts} posts / ${m.plans} planes`;
          if (elPur) elPur.textContent = String(m.sandboxPurchases);
        }
        const feedEl = document.getElementById('f111-feed-list');
        if (feedEl && feed.data && Array.isArray(feed.data.items)) {
          feedEl.innerHTML = feed.data.items.map(it =>
            `<div class="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">` +
            `<div class="flex items-center justify-between gap-2"><span class="font-bold text-violet-300">${it.visibility}</span>` +
            `<span class="px-2 py-0.5 rounded text-[10px] font-bold ${it.unlocked ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'}">${it.unlocked ? 'DESBLOQUEADO' : it.requiresAction}</span></div>` +
            `<div class="text-slate-200">${it.text}</div>` +
            `</div>`
          ).join('');
        }
      } catch (e) {
        const term = document.getElementById('f111-demo-terminal');
        if (term) term.textContent = `Error: ${e.message}`;
      }
    }

    async function followCreator111UI() {
      const role = document.getElementById('f111-role-select')?.value || 'VIEWER';
      const uid = `UI-${role}`;
      const res = await fetch('/api/v1/creator-social/follow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actor: { userId: uid, role, isAgeVerified18: true }, creatorId: 'model-valeria', follow: true })
      });
      const json = await res.json();
      const term = document.getElementById('f111-demo-terminal');
      if (term) term.textContent = JSON.stringify(json, null, 2);
      await loadCreatorSocialOverviewUI();
    }

    async function subscribeSandbox111UI() {
      const role = document.getElementById('f111-role-select')?.value || 'VIEWER';
      const uid = `UI-${role}`;
      await fetch('/api/v1/creator-social/wallet/sandbox-credit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ viewerId: uid, tokens: 600 })
      });
      const res = await fetch('/api/v1/creator-social/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actor: { userId: uid, role, isAgeVerified18: true }, creatorId: 'model-valeria', planId: 'plan-valeria-monthly', acceptedTerms: true, idempotencyKey: `ui-sub-${uid}-${Date.now()}` })
      });
      const json = await res.json();
      const term = document.getElementById('f111-demo-terminal');
      if (term) term.textContent = JSON.stringify(json, null, 2);
      await loadCreatorSocialOverviewUI();
    }

    async function createPost111UI() {
      const role = document.getElementById('f111-role-select')?.value || 'MODEL';
      const uid = role === 'MODEL' ? 'model-valeria' : `UI-${role}`;
      const text = document.getElementById('f111-post-text')?.value || 'Publicación 111';
      const visibility = document.getElementById('f111-post-vis')?.value || 'PUBLIC';
      const res = await fetch('/api/v1/creator-social/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actor: { userId: uid, role, isAgeVerified18: true, kycApproved: true }, creatorId: 'model-valeria', text, visibility })
      });
      const json = await res.json();
      const term = document.getElementById('f111-demo-terminal');
      if (term) term.textContent = JSON.stringify(json, null, 2);
      await loadCreatorSocialOverviewUI();
    }

    async function runCreatorSocialDemoUI() {
      const term = document.getElementById('f111-demo-terminal');
      if (term) term.textContent = 'Ejecutando laboratorio 12/12 de Fase 111...';
      const res = await fetch('/api/v1/creator-social/demonstration', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });
      const json = await res.json();
      if (term) term.textContent = JSON.stringify(json.data || json, null, 2);
      await loadCreatorSocialOverviewUI();
    }

"""
if "function loadCreatorSocialOverviewUI" not in html:
    assert js_anchor in html, "JS anchor missing"
    html = html.replace(js_anchor, js_block + js_anchor, 1)

ps_path.write_text(html, encoding="utf-8")
shutil.copyfile(ps_path, idx_path)
print("INJECT_FASE_111_UI_OK")
