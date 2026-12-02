from pathlib import Path
import shutil

ROOT = Path(r"d:/proyectos/webcams")
ps_path = ROOT / "platform_showcase.html"
idx_path = ROOT / "index.html"
html = ps_path.read_text(encoding="utf-8")

opt_anchor = '<option value="monetized-messaging">💌 Monetized Private Messaging &amp; Fan Center 94.0 (Fase 113)</option>'
opt_new = opt_anchor + '\n          <option value="subscriptions-billing">👑 Subscriptions, VIP Memberships &amp; Billing 95.0 (Fase 114)</option>'
if 'value="subscriptions-billing"' not in html:
    assert opt_anchor in html, "Select option anchor missing"
    html = html.replace(opt_anchor, opt_new, 1)

btn_anchor = """          <button id="btn-studio-shortcut-monetized-messaging" onclick="switchView('monetized-messaging'); loadMonetizedMessagingOverviewUI();" class="px-3.5 py-2 rounded-xl bg-pink-700 hover:bg-pink-600 border border-pink-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            💌 MENSAJES PPV &amp; FANS (94.0)
          </button>"""
btn_new = btn_anchor + """
          <button id="btn-studio-shortcut-subscriptions-billing" onclick="switchView('subscriptions-billing'); loadSubscriptionsBillingOverviewUI();" class="px-3.5 py-2 rounded-xl bg-purple-700 hover:bg-purple-600 border border-purple-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            👑 MEMBRESÍAS VIP (95.0)
          </button>"""
if "btn-studio-shortcut-subscriptions-billing" not in html:
    assert btn_anchor in html, "Studio shortcut anchor missing"
    html = html.replace(btn_anchor, btn_new, 1)

tool_anchor = """      if (viewName === 'monetized-messaging' && typeof loadMonetizedMessagingOverviewUI === 'function') {
        loadMonetizedMessagingOverviewUI();
      }"""
tool_new = tool_anchor + """
      if (viewName === 'subscriptions-billing' && typeof loadSubscriptionsBillingOverviewUI === 'function') {
        loadSubscriptionsBillingOverviewUI();
      }"""
if "viewName === 'subscriptions-billing'" not in html:
    assert tool_anchor in html, "handlePlatformTool anchor missing"
    html = html.replace(tool_anchor, tool_new, 1)

sec_anchor = "    <!-- FASE 97: ROOM COMMERCE DRAWER ADAPTABLE (COMPATIBLE CON MINI-PLAYER FLOTANTE) -->"
sec_html = """    <!-- FASE 114: ADVANCED SUBSCRIPTIONS, VIP MEMBERSHIPS & RECURRING BILLING 95.0 -->
    <section id="view-subscriptions-billing" class="hidden min-h-screen text-slate-100 p-4 sm:p-6 md:p-8 overflow-x-hidden" style="background: var(--ds-bg-graphite, #0b0d13);">
      <div class="max-w-7xl mx-auto space-y-6">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4 rounded-2xl p-5 border" style="background: var(--ds-surface-elevated, #131722); border-color: var(--ds-border-subtle);">
          <div>
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/15 border border-purple-400/30 text-purple-300 text-xs font-semibold mb-2">
              FASE 114 • SUBSCRIPTIONS, VIP MEMBERSHIPS &amp; BILLING 95.0
            </div>
            <h2 class="text-2xl md:text-3xl font-black tracking-tight text-white">Membresías VIP, Descuentos, Renovaciones y Reparto de Ingresos</h2>
            <p class="text-xs sm:text-sm text-slate-400 mt-1">
              Planes FREE / MONTHLY / VIP transparentes, promociones con expiración, checkout sandbox con consentimiento, cancelación sin fricción y ledger.
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <select id="f114-role-select" onchange="loadSubscriptionsBillingOverviewUI()" class="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-semibold text-white">
              <option value="VIEWER">VIEWER</option>
              <option value="MODEL">MODEL</option>
              <option value="STUDIO">STUDIO</option>
              <option value="MODERATOR">MODERATOR</option>
              <option value="ADMIN">ADMIN</option>
              <option value="SUPER_ADMIN">SUPER_ADMIN</option>
            </select>
            <button id="f114-btn-run-demo" onclick="runSubscriptionsBillingDemoUI()" class="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-xs font-bold text-white shadow cursor-pointer">
              ▶ Ejecutar Lab 10/10
            </button>
          </div>
        </div>

        <div id="f114-kpi-grid" class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div class="rounded-xl p-4 border" style="background: var(--ds-surface-elevated, #131722); border-color: var(--ds-border-subtle);">
            <div class="text-xs text-slate-400">Planes / Promos</div>
            <div id="f114-kpi-plans" class="text-xl font-black text-white mt-1">--</div>
          </div>
          <div class="rounded-xl p-4 border" style="background: var(--ds-surface-elevated, #131722); border-color: var(--ds-border-subtle);">
            <div class="text-xs text-slate-400">Suscripciones Activas</div>
            <div id="f114-kpi-active" class="text-xl font-black text-purple-300 mt-1">--</div>
          </div>
          <div class="rounded-xl p-4 border" style="background: var(--ds-surface-elevated, #131722); border-color: var(--ds-border-subtle);">
            <div class="text-xs text-slate-400">Asientos Ledger</div>
            <div id="f114-kpi-ledger" class="text-xl font-black text-amber-300 mt-1">--</div>
          </div>
          <div class="rounded-xl p-4 border" style="background: var(--ds-surface-elevated, #131722); border-color: var(--ds-border-subtle);">
            <div class="text-xs text-slate-400">Política Emisión</div>
            <div id="f114-kpi-gov" class="text-xs font-bold text-emerald-300 mt-2 break-words">broadcastEnabled=false • 1080p</div>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div class="rounded-2xl p-5 border space-y-4" style="background: var(--ds-surface-elevated, #131722); border-color: var(--ds-border-subtle);">
            <h3 class="text-base font-bold text-white">Planes Disponibles &amp; Checkout Sandbox</h3>
            <div id="f114-plans-list" class="space-y-2 text-xs"></div>
            <div class="flex flex-col sm:flex-row gap-2">
              <input id="f114-promo-input" type="text" value="VALERIA20" placeholder="Código promo (ej. VALERIA20)" class="flex-1 px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white" />
              <button id="f114-btn-checkout-vip" onclick="checkoutVip114UI()" class="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-xs font-bold text-white cursor-pointer">
                👑 Activar VIP (Sandbox)
              </button>
              <button id="f114-btn-cancel-sub" onclick="cancelSub114UI()" class="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold text-white cursor-pointer">
                Cancelar Renovación
              </button>
            </div>
          </div>

          <div class="rounded-2xl p-5 border space-y-4" style="background: var(--ds-surface-elevated, #131722); border-color: var(--ds-border-subtle);">
            <h3 class="text-base font-bold text-white">Facturación, Reparto de Ingresos &amp; Lab 10/10</h3>
            <pre id="f114-demo-terminal" class="bg-slate-950 border border-slate-800 rounded-xl p-3 text-[11px] leading-relaxed text-purple-300 overflow-x-auto max-h-72 overflow-y-auto whitespace-pre-wrap break-words">Listo para ejecutar Subscriptions &amp; VIP Billing 95.0...</pre>
          </div>
        </div>
      </div>
    </section>

"""
if 'id="view-subscriptions-billing"' not in html:
    assert sec_anchor in html, "Section anchor missing"
    html = html.replace(sec_anchor, sec_html + sec_anchor, 1)

js_anchor = "    async function runCreatorProfileDemoUI() {"
js_block = """    async function loadSubscriptionsBillingOverviewUI() {
      const role = document.getElementById('f114-role-select')?.value || 'VIEWER';
      const uid = role === 'MODEL' ? 'model-valeria' : `UI-${role}`;
      try {
        const [ovRes, plansRes] = await Promise.all([
          fetch(`/api/v1/subscriptions-billing/overview?role=${encodeURIComponent(role)}&userId=${encodeURIComponent(uid)}`),
          fetch('/api/v1/subscriptions-billing/plans?creatorId=model-valeria')
        ]);
        const ov = await ovRes.json();
        const plans = await plansRes.json();
        if (ov.data && ov.data.metrics) {
          const m = ov.data.metrics;
          const elP = document.getElementById('f114-kpi-plans');
          const elA = document.getElementById('f114-kpi-active');
          const elL = document.getElementById('f114-kpi-ledger');
          if (elP) elP.textContent = `${m.plans} / ${m.promotions}`;
          if (elA) elA.textContent = String(m.activeSubscriptions);
          if (elL) elL.textContent = String(m.ledgerEntries);
        }
        const listEl = document.getElementById('f114-plans-list');
        if (listEl && Array.isArray(plans.data)) {
          listEl.innerHTML = plans.data.map(p =>
            `<div class="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-2">` +
            `<div><span class="font-bold text-purple-300">${p.kind}</span> • <span class="text-white">${p.name}</span> <span class="text-slate-400">(${(p.benefits || []).join(', ')})</span></div>` +
            `<span class="px-2 py-0.5 rounded bg-slate-800 text-amber-300 font-bold">${p.priceTokens} tokens</span></div>`
          ).join('');
        }
      } catch (e) {
        const term = document.getElementById('f114-demo-terminal');
        if (term) term.textContent = `Error: ${e.message}`;
      }
    }

    async function checkoutVip114UI() {
      const role = document.getElementById('f114-role-select')?.value || 'VIEWER';
      const uid = `UI-${role}`;
      const promoCode = document.getElementById('f114-promo-input')?.value || '';
      await fetch('/api/v1/subscriptions-billing/wallet/sandbox-credit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ viewerId: uid, tokens: 1500 })
      });
      const res = await fetch('/api/v1/subscriptions-billing/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actor: { userId: uid, role, isAgeVerified18: true }, creatorId: 'model-valeria', planId: 'tier-valeria-vip', recurringConsent: true, promoCode, idempotencyKey: `ui-sb-${uid}-${Date.now()}` })
      });
      const json = await res.json();
      const term = document.getElementById('f114-demo-terminal');
      if (term) term.textContent = JSON.stringify(json, null, 2);
      await loadSubscriptionsBillingOverviewUI();
    }

    async function cancelSub114UI() {
      const role = document.getElementById('f114-role-select')?.value || 'VIEWER';
      const uid = `UI-${role}`;
      const res = await fetch('/api/v1/subscriptions-billing/cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actor: { userId: uid, role, isAgeVerified18: true }, creatorId: 'model-valeria' })
      });
      const json = await res.json();
      const term = document.getElementById('f114-demo-terminal');
      if (term) term.textContent = JSON.stringify(json, null, 2);
      await loadSubscriptionsBillingOverviewUI();
    }

    async function runSubscriptionsBillingDemoUI() {
      const term = document.getElementById('f114-demo-terminal');
      if (term) term.textContent = 'Ejecutando laboratorio 10/10 de Fase 114...';
      const res = await fetch('/api/v1/subscriptions-billing/demonstration', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });
      const json = await res.json();
      if (term) term.textContent = JSON.stringify(json.data || json, null, 2);
      await loadSubscriptionsBillingOverviewUI();
    }

"""
if "function loadSubscriptionsBillingOverviewUI" not in html:
    assert js_anchor in html, "JS anchor missing"
    html = html.replace(js_anchor, js_block + js_anchor, 1)

ps_path.write_text(html, encoding="utf-8")
shutil.copyfile(ps_path, idx_path)
print("INJECT_FASE_114_UI_OK")
