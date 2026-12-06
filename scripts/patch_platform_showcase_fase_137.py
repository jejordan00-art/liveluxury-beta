from pathlib import Path

SHOWCASE_PATH = Path("d:/proyectos/webcams/platform_showcase.html")
INDEX_PATH = Path("d:/proyectos/webcams/index.html")

html = SHOWCASE_PATH.read_text(encoding="utf-8")

# 1. Wire the 3 real unwired legacy buttons found by audit_fase_137_controls.py
html = html.replace(
    '<button class="px-3 py-1 rounded bg-emerald-600 text-white font-bold">ON (-6 dB)</button>',
    '<button onclick="this.textContent = this.textContent.includes(\'ON\') ? \'MUTED\' : \'ON (-6 dB)\'" class="px-3 py-1 rounded bg-emerald-600 text-white font-bold cursor-pointer">ON (-6 dB)</button>',
    1,
)
html = html.replace(
    '<button title="Conexión WebRTC SFU Activa (4,500 kbps)" class="text-emerald-400 hover:text-emerald-300 transition">',
    '<button onclick="switchView(\'infra-streaming\')" title="Conexión WebRTC SFU Activa (4,500 kbps)" class="text-emerald-400 hover:text-emerald-300 transition cursor-pointer">',
    1,
)
html = html.replace(
    '<button class="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold transition">Detener Stream</button>',
    '<button onclick="switchView(\'creator-broadcast-125\')" class="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold transition cursor-pointer">Detener Stream</button>',
    1,
)

# 2. Add #f137-btn-audit
BTN_ANCHOR = """            <button id="f136-btn-ux-audit" onclick="loadUx136AuditUI()" class="f136-touch-target px-4 py-2 rounded-xl bg-[#29C7B8] hover:bg-teal-400 text-[#101827] text-xs font-bold cursor-pointer">
              ✨ Diseño &amp; A11y 117.0
            </button>"""
BTN_NEW = BTN_ANCHOR + """
            <button id="f137-btn-audit" onclick="runButton137AuditUI()" class="f136-touch-target px-4 py-2 rounded-xl bg-[#8765E8] hover:bg-violet-500 text-[#F4F7FC] text-xs font-bold cursor-pointer">
              🔘 Auditoría Botones 118.0
            </button>"""
if 'f137-btn-audit' not in html:
    assert BTN_ANCHOR in html, "BTN_ANCHOR not found"
    html = html.replace(BTN_ANCHOR, BTN_NEW, 1)

JS_ANCHOR = "    async function loadInfraStreamingOverviewUI() {"
JS_137 = """    async function runButton137AuditUI() {
      const res = await fetch('/api/v1/external-beta-128/button-audit?role=ADMIN');
      f128Log('BUTTON_AUDIT_137', await res.json());
    }

""" + JS_ANCHOR

if "async function runButton137AuditUI" not in html:
    assert JS_ANCHOR in html, "JS_ANCHOR not found"
    html = html.replace(JS_ANCHOR, JS_137, 1)

SHOWCASE_PATH.write_text(html, encoding="utf-8")
INDEX_PATH.write_text(html, encoding="utf-8")
print("Patched platform_showcase.html and synced index.html for Fase 137.")
