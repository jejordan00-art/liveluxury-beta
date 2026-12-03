from pathlib import Path
import shutil

path = Path("platform_showcase.html")
html = path.read_text(encoding="utf-8")

opt_anchor = '<option value="global-admin">🏛️ Global Admin Command Center &amp; Feature Flags 96.0 (Fase 115)</option>'
opt_new = opt_anchor + '\n          <option value="discovery-center">🔍 Creator Discovery, Recommendations &amp; Growth 97.0 (Fase 116)</option>'
assert opt_anchor in html, "Select option anchor missing"
html = html.replace(opt_anchor, opt_new, 1)

btn_anchor = """          <button id="btn-studio-shortcut-global-admin" onclick="switchView('global-admin'); loadGlobalAdminOverviewUI();" class="px-3.5 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 border border-slate-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            🏛️ ADMIN COMMAND (96.0)
          </button>"""
btn_new = btn_anchor + """
          <button id="btn-studio-shortcut-discovery-center" onclick="switchView('discovery-center'); loadDiscoveryCenterOverviewUI();" class="px-3.5 py-2 rounded-xl bg-indigo-700 hover:bg-indigo-600 border border-violet-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            🔍 Discovery 97.0
          </button>"""
assert btn_anchor in html, "Studio shortcut anchor missing"
html = html.replace(btn_anchor, btn_new, 1)

tool_anchor = """      if (viewName === 'global-admin' && typeof loadGlobalAdminOverviewUI === 'function') {
        loadGlobalAdminOverviewUI();
      }"""
tool_new = tool_anchor + """
      if (viewName === 'discovery-center' && typeof loadDiscoveryCenterOverviewUI === 'function') {
        loadDiscoveryCenterOverviewUI();
      }"""
assert tool_anchor in html, "handlePlatformTool anchor missing"
html = html.replace(tool_anchor, tool_new, 1)

sec_anchor = "    <!-- FASE 97: ROOM COMMERCE DRAWER ADAPTABLE (COMPATIBLE CON MINI-PLAYER FLOTANTE) -->"
sec_html = """    <!-- FASE 116: AI CREATOR DISCOVERY, INTELLIGENT RECOMMENDATION & GROWTH CENTER 97.0 -->
    <section id="view-discovery-center" class="hidden min-h-screen text-slate-100 p-4 sm:p-6 md:p-8 overflow-x-hidden" style="background: var(--ds-bg-graphite, #0b0d13);">
      <div class="max-w-7xl mx-auto space-y-6">
        <div class="rounded-2xl border border-indigo-500/30 bg-gradient-to-r from-[#121626] via-[#171c32] to-[#121626] p-5 sm:p-6 shadow-2xl">
          <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-400/30 text-indigo-300 text-xs font-semibold mb-2">
                <span>FASE 116 · 97.0</span>
                <span>·</span>
                <span id="f116-broadcast-badge">Broadcast: DESHABILITADO · Máx 1080p</span>
              </div>
              <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">Creator Discovery &amp; Recommendation Center 97.0</h1>
              <p class="text-slate-300 text-sm mt-1">Buscador inteligente, recomendaciones explicables, etiquetas gobernadas, favoritos, seguidos y control de privacidad por rol.</p>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <select id="f116-role-select" onchange="loadDiscoveryCenterOverviewUI()" class="px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-700 text-xs text-slate-100">
                <option value="VIEWER" selected>Espectador (viewer-1)</option>
                <option value="MODEL">Modelo (creator_valentina)</option>
                <option value="STUDIO">Estudio (studio-aurora-01)</option>
                <option value="MODERATOR">Moderador (mod-1)</option>
                <option value="ADMIN">Administrador (admin-1)</option>
                <option value="SUPER_ADMIN">Super Admin (superadmin-1)</option>
              </select>
              <button id="f116-btn-run-demo" onclick="f116RunDemo()" class="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold shadow cursor-pointer transition">
                Ejecutar Lab 18/18
              </button>
            </div>
          </div>
          <div id="f116-demo-banner" class="hidden mt-4 rounded-xl border border-emerald-500/30 bg-emerald-950/30 p-3 text-xs text-emerald-200"></div>
        </div>

        <!-- Search & Filter Bar -->
        <div class="rounded-2xl border border-slate-800 bg-[#121622] p-5 space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div class="md:col-span-5">
              <label class="block text-xs text-slate-400 mb-1" for="f116-search-input">Buscar por nombre artístico, alias o etiqueta</label>
              <input id="f116-search-input" type="text" placeholder="Ej. Valentina, arte, vip..." oninput="f116Autocomplete()" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:border-indigo-400 focus:outline-none" />
              <div id="f116-autocomplete-box" class="text-xs text-indigo-300 mt-1"></div>
            </div>
            <div class="md:col-span-2">
              <label class="block text-xs text-slate-400 mb-1" for="f116-filter-category">Categoría</label>
              <select id="f116-filter-category" class="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white">
                <option value="">Todas</option>
                <option value="glamour">Glamour &amp; Conversación</option>
                <option value="music-art">Música &amp; Arte</option>
                <option value="vip-club">Club VIP &amp; Exclusivos</option>
              </select>
            </div>
            <div class="md:col-span-2">
              <label class="block text-xs text-slate-400 mb-1" for="f116-filter-lang">Idioma</label>
              <select id="f116-filter-lang" class="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white">
                <option value="">Todos</option>
                <option value="es">Español (es)</option>
                <option value="en">Inglés (en)</option>
                <option value="fr">Francés (fr)</option>
              </select>
            </div>
            <div class="md:col-span-3 flex items-end gap-2">
              <select id="f116-sort-select" class="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white">
                <option value="RELEVANCE">Orden: Relevancia</option>
                <option value="NEWEST">Orden: Nuevos creadores</option>
                <option value="POPULARITY">Orden: Popularidad real</option>
              </select>
              <button id="f116-btn-search" onclick="f116Search()" class="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold cursor-pointer shrink-0">Buscar</button>
            </div>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/80 text-xs">
            <div class="flex items-center gap-3">
              <label class="inline-flex items-center gap-2 cursor-pointer text-slate-300">
                <input id="f116-personalization-toggle" type="checkbox" checked onchange="f116TogglePersonalization()" class="rounded border-slate-600 bg-slate-900 text-indigo-500" />
                <span>Recomendaciones personalizadas (consentimiento explícito)</span>
              </label>
            </div>
            <div id="f116-search-meta" class="text-slate-400">Listo para buscar perfiles elegibles.</div>
          </div>
        </div>

        <!-- Results Grid -->
        <div class="space-y-3">
          <h2 class="text-lg font-bold text-white">Descubre Creadores Verificados</h2>
          <div id="f116-results-grid" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"></div>
        </div>

        <!-- Explainable Recommendations & Governance -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div class="rounded-2xl border border-slate-800 bg-[#121622] p-5 space-y-3">
            <h3 class="text-base font-bold text-white">Recomendaciones Explicables</h3>
            <p id="f116-rec-reason" class="text-xs text-slate-400"></p>
            <div id="f116-rec-list" class="space-y-2 text-xs"></div>
          </div>
          <div class="rounded-2xl border border-slate-800 bg-[#121622] p-5 space-y-3">
            <h3 class="text-base font-bold text-white">Copiloto &amp; Seguridad de Descubrimiento 97.0</h3>
            <div class="flex gap-2">
              <input id="f116-copilot-input" type="text" placeholder="Consultar Copiloto o probar rechazo de manipulación..." class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white" />
              <button id="f116-btn-copilot" onclick="f116AskCopilot()" class="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-indigo-500/40 text-xs font-semibold text-indigo-200 cursor-pointer shrink-0">Consultar</button>
            </div>
            <div id="f116-copilot-output" class="rounded-xl bg-slate-950/70 border border-slate-800 p-3 text-xs text-slate-300">Sin consultas recientes.</div>
          </div>
        </div>
      </div>
    </section>

"""
assert sec_anchor in html, "Section anchor missing"
html = html.replace(sec_anchor, sec_html + sec_anchor, 1)

script_anchor = "    async function loadGlobalAdminOverviewUI() {"
assert script_anchor in html, "Script anchor missing"

js_code = """    function f116ActorHeaders() {
      const sel = document.getElementById('f116-role-select');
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

    async function loadDiscoveryCenterOverviewUI() {
      const actor = f116ActorHeaders();
      const res = await fetch(`/api/v1/discovery-center/overview?role=${encodeURIComponent(actor.role)}&userId=${encodeURIComponent(actor.actorId)}`);
      const json = await res.json();
      if (json.status === 'ok' && json.data) {
        const badge = document.getElementById('f116-broadcast-badge');
        if (badge) {
          const b = json.data.broadcastPolicy?.broadcastEnabled ? 'HABILITADO' : 'DESHABILITADO';
          badge.textContent = `Broadcast: ${b} · Máx ${json.data.maxResolution || '1920x1080'}`;
        }
        f116RenderRecommendations(json.data.home?.recommended);
      }
      await f116Search();
    }

    async function f116Search() {
      const actor = f116ActorHeaders();
      const q = encodeURIComponent((document.getElementById('f116-search-input')?.value || '').trim());
      const cat = encodeURIComponent(document.getElementById('f116-filter-category')?.value || '');
      const lang = encodeURIComponent(document.getElementById('f116-filter-lang')?.value || '');
      const sort = encodeURIComponent(document.getElementById('f116-sort-select')?.value || 'RELEVANCE');
      const res = await fetch(`/api/v1/discovery-center/search?query=${q}&category=${cat}&languages=${lang}&sortBy=${sort}&userId=${encodeURIComponent(actor.actorId)}`);
      const json = await res.json();
      const grid = document.getElementById('f116-results-grid');
      const meta = document.getElementById('f116-search-meta');
      if (!grid) return;
      if (json.status !== 'ok') {
        grid.innerHTML = `<div class="col-span-full text-xs text-rose-300">${json.message || 'Error en búsqueda'}</div>`;
        return;
      }
      const items = json.data.items || [];
      if (meta) meta.textContent = `${json.data.total} perfiles elegibles encontrados (${json.data.latencyMs} ms)`;
      if (items.length === 0) {
        grid.innerHTML = '<div class="col-span-full rounded-xl border border-slate-800 bg-slate-900/60 p-6 text-center text-sm text-slate-400">No se encontraron perfiles elegibles con esos filtros.</div>';
        return;
      }
      grid.innerHTML = items.map((item) => {
        const c = item.creator;
        const featuredTag = c.featuredType ? `<span class="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-200 text-[10px] font-semibold">${c.featuredType}</span>` : '';
        return `
          <div class="rounded-2xl border border-slate-800 bg-[#151a28] p-4 flex flex-col justify-between gap-3 hover:border-indigo-500/50 transition">
            <div class="space-y-2">
              <div class="flex items-start justify-between gap-2">
                <div>
                  <h3 class="text-base font-bold text-white">${c.stageName}</h3>
                  <p class="text-xs text-indigo-300">@${c.alias} · ${c.categorySlug}</p>
                </div>
                ${featuredTag}
              </div>
              <p class="text-xs text-slate-300 line-clamp-2">${c.publicBio}</p>
              <div class="flex flex-wrap gap-1">
                ${(c.tags || []).map((t) => `<span class="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 text-[11px]">#${t}</span>`).join('')}
              </div>
              <div class="text-[11px] text-slate-400">
                Estado: <span class="text-slate-200">${c.availability}</span> · Plan: <span class="text-slate-200">${c.subscriptionType}</span>
              </div>
              <div class="text-[11px] text-indigo-200/80">${item.explainability?.reason || ''}</div>
            </div>
            <div class="flex items-center gap-2 pt-2 border-t border-slate-800/80">
              <button onclick="f116ToggleFavorite('${c.creatorId}', ${!item.isFavorite})" class="flex-1 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${item.isFavorite ? 'bg-rose-600/30 border border-rose-400/40 text-rose-200' : 'bg-slate-800 hover:bg-slate-700 text-slate-200'}">
                ${item.isFavorite ? '★ Favorito' : '☆ Favorito'}
              </button>
              <button onclick="f116ToggleFollow('${c.creatorId}', ${!item.isFollowing})" class="flex-1 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${item.isFollowing ? 'bg-indigo-600/40 border border-indigo-400/50 text-indigo-100' : 'bg-indigo-600 hover:bg-indigo-500 text-white'}">
                ${item.isFollowing ? '✓ Siguiendo' : '+ Seguir'}
              </button>
            </div>
          </div>
        `;
      }).join('');
    }

    async function f116Autocomplete() {
      const prefix = (document.getElementById('f116-search-input')?.value || '').trim();
      const box = document.getElementById('f116-autocomplete-box');
      if (!box) return;
      if (!prefix) { box.textContent = ''; return; }
      const res = await fetch(`/api/v1/discovery-center/autocomplete?prefix=${encodeURIComponent(prefix)}`);
      const json = await res.json();
      if (json.status === 'ok') {
        const names = (json.data.creators || []).map((c) => c.stageName);
        const tags = (json.data.tags || []).map((t) => `#${t}`);
        box.textContent = [...names, ...tags].slice(0, 5).join(' · ');
      }
    }

    async function f116ToggleFavorite(creatorId, favorite) {
      const actor = f116ActorHeaders();
      await fetch('/api/v1/discovery-center/favorites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actor, creatorId, favorite })
      });
      await f116Search();
    }

    async function f116ToggleFollow(creatorId, follow) {
      const actor = f116ActorHeaders();
      await fetch('/api/v1/discovery-center/following', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actor, creatorId, follow })
      });
      await f116Search();
    }

    function f116RenderRecommendations(recData) {
      const reasonEl = document.getElementById('f116-rec-reason');
      const listEl = document.getElementById('f116-rec-list');
      if (!recData || !listEl) return;
      if (reasonEl) reasonEl.textContent = `${recData.personalized ? 'Personalizado' : 'No personalizado'}: ${recData.reason}`;
      listEl.innerHTML = (recData.items || []).map((it) => `
        <div class="rounded-xl border border-slate-800 bg-slate-900/70 p-2.5 flex items-center justify-between gap-2">
          <div>
            <span class="font-semibold text-white">${it.creator.stageName}</span>
            <span class="text-slate-400"> — ${it.explanation}</span>
          </div>
          <span class="px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-300 text-[10px]">${it.recommendationType}</span>
        </div>
      `).join('');
    }

    async function f116TogglePersonalization() {
      const actor = f116ActorHeaders();
      const optIn = Boolean(document.getElementById('f116-personalization-toggle')?.checked);
      await fetch('/api/v1/discovery-center/personalization', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actor, optIn, clearHistory: !optIn })
      });
      const recRes = await fetch(`/api/v1/discovery-center/recommendations?userId=${encodeURIComponent(actor.actorId)}`);
      const recJson = await recRes.json();
      if (recJson.status === 'ok') f116RenderRecommendations(recJson.data);
    }

    async function f116AskCopilot() {
      const actor = f116ActorHeaders();
      const prompt = document.getElementById('f116-copilot-input')?.value || 'Analiza los resultados de descubrimiento actuales';
      const out = document.getElementById('f116-copilot-output');
      const res = await fetch('/api/v1/discovery-center/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actor, prompt })
      });
      const json = await res.json();
      if (out) {
        out.textContent = json.status === 'ok'
          ? `${json.data.summary} (${(json.data.recommendations || []).join(' ')})`
          : `HTTP ${res.status}: ${json.message}`;
      }
    }

    async function f116RunDemo() {
      const res = await fetch('/api/v1/discovery-center/demonstration', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });
      const json = await res.json();
      const banner = document.getElementById('f116-demo-banner');
      if (banner && json.status === 'ok') {
        banner.classList.remove('hidden');
        banner.textContent = `Lab Fase 116: ${json.data.passedCount}/${json.data.totalCount} escenarios aprobados · broadcastEnabled=${json.data.broadcastEnabledAtEnd} · maxResolution=${json.data.maxResolution}`;
      }
    }

"""

html = html.replace(script_anchor, js_code + script_anchor, 1)
path.write_text(html, encoding="utf-8")
shutil.copyfile("platform_showcase.html", "index.html")
print("INJECTED_FASE_116_UI_OK")
