from pathlib import Path

SHOWCASE_PATH = Path("d:/proyectos/webcams/platform_showcase.html")
INDEX_PATH = Path("d:/proyectos/webcams/index.html")

html = SHOWCASE_PATH.read_text(encoding="utf-8")

OLD_CSS = """    :root {
      --ds-bg-graphite: #101827;
      --ds-surface-elevated: #1B2638;"""

NEW_CSS = """    :root {
      --ds-bg-graphite: #101827;
      --ds-bg-secondary: #162235;
      --ds-surface-elevated: #1B2638;"""

if "--ds-bg-secondary: #162235;" not in html:
    assert OLD_CSS in html, "OLD_CSS not found"
    html = html.replace(OLD_CSS, NEW_CSS, 1)

REDUCE_ANCHOR = """    @media (prefers-reduced-motion: reduce) {"""
ACCESS_CSS = """    button:focus-visible, select:focus-visible, input:focus-visible, a:focus-visible {
      outline: 2px solid #29C7B8 !important;
      outline-offset: 2px;
    }
    .f136-touch-target {
      min-height: 44px;
    }
    @media (prefers-reduced-motion: reduce) {"""

if ".f136-touch-target" not in html:
    assert REDUCE_ANCHOR in html, "REDUCE_ANCHOR not found"
    html = html.replace(REDUCE_ANCHOR, ACCESS_CSS, 1)

BTN_ANCHOR = """            <button id="f135-btn-skip" onclick="onboarding135ActionUI('SKIP')" class="px-4 py-2 rounded-xl bg-[#243149] hover:bg-slate-700 text-[#B8C5D8] text-xs font-bold cursor-pointer">
              ⏭ Omitir Tutorial
            </button>"""
BTN_NEW = BTN_ANCHOR + """
            <button id="f136-btn-ux-audit" onclick="loadUx136AuditUI()" class="f136-touch-target px-4 py-2 rounded-xl bg-[#29C7B8] hover:bg-teal-400 text-[#101827] text-xs font-bold cursor-pointer">
              ✨ Diseño &amp; A11y 117.0
            </button>"""
if 'f136-btn-ux-audit' not in html:
    assert BTN_ANCHOR in html, "BTN_ANCHOR not found"
    html = html.replace(BTN_ANCHOR, BTN_NEW, 1)

JS_ANCHOR = "    async function loadInfraStreamingOverviewUI() {"
JS_136 = """    async function loadUx136AuditUI() {
      const res = await fetch('/api/v1/external-beta-128/ux-audit?role=VIEWER');
      f128Log('UX_A11Y_136', await res.json());
    }

""" + JS_ANCHOR

if "async function loadUx136AuditUI" not in html:
    assert JS_ANCHOR in html, "JS_ANCHOR not found"
    html = html.replace(JS_ANCHOR, JS_136, 1)

SHOWCASE_PATH.write_text(html, encoding="utf-8")
INDEX_PATH.write_text(html, encoding="utf-8")
print("Patched platform_showcase.html and synced index.html for Fase 136.")
