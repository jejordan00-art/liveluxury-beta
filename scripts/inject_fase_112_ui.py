from pathlib import Path
import shutil

ROOT = Path(r"d:/proyectos/webcams")
ps_path = ROOT / "platform_showcase.html"
idx_path = ROOT / "index.html"
html = ps_path.read_text(encoding="utf-8")

opt_anchor = '<option value="creator-social">✨ Creator Subscriptions &amp; Exclusive Social Feed 92.0 (Fase 111)</option>'
opt_new = opt_anchor + '\n          <option value="media-vault">🔐 Premium Media Vault, PPV &amp; Video Delivery 93.0 (Fase 112)</option>'
if 'value="media-vault"' not in html:
    assert opt_anchor in html, "Select option anchor missing"
    html = html.replace(opt_anchor, opt_new, 1)

btn_anchor = """          <button id="btn-studio-shortcut-creator-social" onclick="switchView('creator-social'); loadCreatorSocialOverviewUI();" class="px-3.5 py-2 rounded-xl bg-violet-700 hover:bg-violet-600 border border-violet-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            ✨ SUSCRIPCIONES &amp; FEED (92.0)
          </button>"""
btn_new = btn_anchor + """
          <button id="btn-studio-shortcut-media-vault" onclick="switchView('media-vault'); loadMediaVaultOverviewUI();" class="px-3.5 py-2 rounded-xl bg-amber-700 hover:bg-amber-600 border border-amber-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            🔐 MEDIA VAULT &amp; PPV (93.0)
          </button>"""
if "btn-studio-shortcut-media-vault" not in html:
    assert btn_anchor in html, "Studio shortcut anchor missing"
    html = html.replace(btn_anchor, btn_new, 1)

tool_anchor = """      if (viewName === 'creator-social' && typeof loadCreatorSocialOverviewUI === 'function') {
        loadCreatorSocialOverviewUI();
      }"""
tool_new = tool_anchor + """
      if (viewName === 'media-vault' && typeof loadMediaVaultOverviewUI === 'function') {
        loadMediaVaultOverviewUI();
      }"""
if "viewName === 'media-vault'" not in html:
    assert tool_anchor in html, "handlePlatformTool anchor missing"
    html = html.replace(tool_anchor, tool_new, 1)

sec_anchor = "    <!-- FASE 97: ROOM COMMERCE DRAWER ADAPTABLE (COMPATIBLE CON MINI-PLAYER FLOTANTE) -->"
sec_html = """    <!-- FASE 112: PREMIUM MEDIA VAULT, PAY-PER-VIEW & SECURE CONTENT DELIVERY 93.0 -->
    <section id="view-media-vault" class="hidden min-h-screen text-slate-100 p-4 sm:p-6 md:p-8 overflow-x-hidden" style="background: var(--ds-bg-graphite, #0b0d13);">
      <div class="max-w-7xl mx-auto space-y-6">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4 rounded-2xl p-5 border" style="background: var(--ds-surface-elevated, #131722); border-color: var(--ds-border-subtle);">
          <div>
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-xs font-semibold mb-2">
              FASE 112 • PREMIUM MEDIA VAULT &amp; PPV CENTER 93.0
            </div>
            <h2 class="text-2xl md:text-3xl font-black tracking-tight text-white">Bóveda Multimedia Privada, Álbumes PPV y Entrega Segura</h2>
            <p class="text-xs sm:text-sm text-slate-400 mt-1">
              Subida validada (EXIF eliminado), procesamiento de video, álbumes PPV con compra sandbox idempotente, URLs firmadas temporales y anti-IDOR.
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <select id="f112-role-select" onchange="loadMediaVaultOverviewUI()" class="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-semibold text-white">
              <option value="VIEWER">VIEWER</option>
              <option value="MODEL">MODEL</option>
              <option value="STUDIO">STUDIO</option>
              <option value="MODERATOR">MODERATOR</option>
              <option value="ADMIN">ADMIN</option>
              <option value="SUPER_ADMIN">SUPER_ADMIN</option>
            </select>
            <button id="f112-btn-run-demo" onclick="runMediaVaultDemoUI()" class="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-xs font-bold text-white shadow cursor-pointer">
              ▶ Ejecutar Lab 12/12
            </button>
          </div>
        </div>

        <div id="f112-kpi-grid" class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div class="rounded-xl p-4 border" style="background: var(--ds-surface-elevated, #131722); border-color: var(--ds-border-subtle);">
            <div class="text-xs text-slate-400">Archivos / Álbumes</div>
            <div id="f112-kpi-assets" class="text-xl font-black text-white mt-1">--</div>
          </div>
          <div class="rounded-xl p-4 border" style="background: var(--ds-surface-elevated, #131722); border-color: var(--ds-border-subtle);">
            <div class="text-xs text-slate-400">Compras PPV Sandbox</div>
            <div id="f112-kpi-ppv" class="text-xl font-black text-amber-300 mt-1">--</div>
          </div>
          <div class="rounded-xl p-4 border" style="background: var(--ds-surface-elevated, #131722); border-color: var(--ds-border-subtle);">
            <div class="text-xs text-slate-400">Estado Álbum PPV</div>
            <div id="f112-kpi-lock" class="text-xs font-bold text-violet-300 mt-2">--</div>
          </div>
          <div class="rounded-xl p-4 border" style="background: var(--ds-surface-elevated, #131722); border-color: var(--ds-border-subtle);">
            <div class="text-xs text-slate-400">Gobernanza Emisión</div>
            <div id="f112-kpi-gov" class="text-xs font-bold text-emerald-300 mt-2 break-words">broadcastEnabled=false • 1080p</div>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div class="rounded-2xl p-5 border space-y-4" style="background: var(--ds-surface-elevated, #131722); border-color: var(--ds-border-subtle);">
            <h3 class="text-base font-bold text-white">Álbum PPV, Subida Segura &amp; Biblioteca Adquirida</h3>
            <div id="f112-album-card" class="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2 text-xs">
              <div class="font-bold text-amber-300">Colección Backstage VIP (400 Sandbox Tokens)</div>
              <div id="f112-album-status" class="text-slate-300">Cargando estado de acceso...</div>
            </div>
            <div class="flex flex-wrap gap-2">
              <button id="f112-btn-buy-ppv" onclick="purchasePpvAlbum112UI()" class="px-3.5 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-xs font-bold text-white cursor-pointer">
                🔓 Comprar PPV (Sandbox)
              </button>
              <button id="f112-btn-upload-photo" onclick="uploadPhoto112UI()" class="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white cursor-pointer">
                📸 Subir Foto (MODEL)
              </button>
            </div>
          </div>

          <div class="rounded-2xl p-5 border space-y-4" style="background: var(--ds-surface-elevated, #131722); border-color: var(--ds-border-subtle);">
            <h3 class="text-base font-bold text-white">Entrega Segura, Auditoría &amp; Lab 12/12</h3>
            <pre id="f112-demo-terminal" class="bg-slate-950 border border-slate-800 rounded-xl p-3 text-[11px] leading-relaxed text-amber-300 overflow-x-auto max-h-72 overflow-y-auto whitespace-pre-wrap break-words">Listo para ejecutar Media Vault &amp; PPV 93.0...</pre>
          </div>
        </div>
      </div>
    </section>

"""
if 'id="view-media-vault"' not in html:
    assert sec_anchor in html, "Section anchor missing"
    html = html.replace(sec_anchor, sec_html + sec_anchor, 1)

js_anchor = "    async function runCreatorProfileDemoUI() {"
js_block = """    async function loadMediaVaultOverviewUI() {
      const role = document.getElementById('f112-role-select')?.value || 'VIEWER';
      const uid = role === 'MODEL' ? 'model-valeria' : `UI-${role}`;
      try {
        const [ovRes, albRes] = await Promise.all([
          fetch(`/api/v1/media-vault/overview?role=${encodeURIComponent(role)}&userId=${encodeURIComponent(uid)}`),
          fetch(`/api/v1/media-vault/album?albumId=alb-112-ppv&role=${encodeURIComponent(role)}&userId=${encodeURIComponent(uid)}`)
        ]);
        const ov = await ovRes.json();
        const alb = await albRes.json();
        if (ov.data && ov.data.metrics) {
          const m = ov.data.metrics;
          const elA = document.getElementById('f112-kpi-assets');
          const elP = document.getElementById('f112-kpi-ppv');
          if (elA) elA.textContent = `${m.totalAssets} archivos / ${m.totalAlbums} álbumes`;
          if (elP) elP.textContent = String(m.totalPpvPurchases);
        }
        if (alb.data) {
          const elL = document.getElementById('f112-kpi-lock');
          const elS = document.getElementById('f112-album-status');
          if (elL) elL.textContent = alb.data.unlocked ? 'DESBLOQUEADO' : 'BLOQUEADO (PPV)';
          if (elS) {
            const url = alb.data.items?.[0]?.signedDeliveryUrl;
            elS.textContent = alb.data.unlocked ? `Acceso concedido • URL firmada: ${url}` : 'Bloqueado: sin acceso al archivo original.';
          }
        }
      } catch (e) {
        const term = document.getElementById('f112-demo-terminal');
        if (term) term.textContent = `Error: ${e.message}`;
      }
    }

    async function purchasePpvAlbum112UI() {
      const role = document.getElementById('f112-role-select')?.value || 'VIEWER';
      const uid = `UI-${role}`;
      await fetch('/api/v1/media-vault/wallet/sandbox-credit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ buyerId: uid, tokens: 500 })
      });
      const res = await fetch('/api/v1/media-vault/ppv/purchase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actor: { userId: uid, role, isAgeVerified18: true }, albumId: 'alb-112-ppv', confirmed: true, idempotencyKey: `ui-ppv-${uid}-${Date.now()}` })
      });
      const json = await res.json();
      const term = document.getElementById('f112-demo-terminal');
      if (term) term.textContent = JSON.stringify(json, null, 2);
      await loadMediaVaultOverviewUI();
    }

    async function uploadPhoto112UI() {
      const role = document.getElementById('f112-role-select')?.value || 'MODEL';
      const uid = role === 'MODEL' ? 'model-valeria' : `UI-${role}`;
      const res = await fetch('/api/v1/media-vault/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actor: { userId: uid, role, isAgeVerified18: true, kycApproved: true }, kind: 'PHOTO', filename: 'studio-shot.webp', mimeType: 'image/webp', sizeBytes: 185000, publishImmediately: true })
      });
      const json = await res.json();
      const term = document.getElementById('f112-demo-terminal');
      if (term) term.textContent = JSON.stringify(json, null, 2);
      await loadMediaVaultOverviewUI();
    }

    async function runMediaVaultDemoUI() {
      const term = document.getElementById('f112-demo-terminal');
      if (term) term.textContent = 'Ejecutando laboratorio 12/12 de Fase 112...';
      const res = await fetch('/api/v1/media-vault/demonstration', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });
      const json = await res.json();
      if (term) term.textContent = JSON.stringify(json.data || json, null, 2);
      await loadMediaVaultOverviewUI();
    }

"""
if "function loadMediaVaultOverviewUI" not in html:
    assert js_anchor in html, "JS anchor missing"
    html = html.replace(js_anchor, js_block + js_anchor, 1)

ps_path.write_text(html, encoding="utf-8")
shutil.copyfile(ps_path, idx_path)
print("INJECT_FASE_112_UI_OK")
