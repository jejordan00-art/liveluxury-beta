from pathlib import Path

SHOWCASE_PATH = Path("d:/proyectos/webcams/platform_showcase.html")
INDEX_PATH = Path("d:/proyectos/webcams/index.html")

html = SHOWCASE_PATH.read_text(encoding="utf-8")

BTN_ANCHOR = """            <button id="f131-btn-export" onclick="exportPilot131SummaryUI()" class="px-4 py-2 rounded-xl bg-[#243149] hover:bg-slate-700 text-[#F4F7FC] text-xs font-bold cursor-pointer">
              📤 Exportar Resumen
            </button>"""
BTN_NEW = BTN_ANCHOR + """
            <button id="f132-btn-regression" onclick="runQuality132RegressionUI()" class="px-4 py-2 rounded-xl bg-[#35C98C] hover:bg-emerald-400 text-[#101827] text-xs font-bold cursor-pointer">
              🧪 Regresión 113.0
            </button>
            <button id="f132-btn-perf" onclick="runQuality132PerfUI()" class="px-4 py-2 rounded-xl bg-[#4385F5] hover:bg-blue-500 text-[#F4F7FC] text-xs font-bold cursor-pointer">
              ⚡ Rendimiento (1-20)
            </button>"""
if 'f132-btn-regression' not in html:
    assert BTN_ANCHOR in html, "BTN_ANCHOR not found"
    html = html.replace(BTN_ANCHOR, BTN_NEW, 1)

JS_ANCHOR = "    async function loadInfraStreamingOverviewUI() {"
JS_132 = """    async function runQuality132RegressionUI() {
      const res = await fetch('/api/v1/external-beta-128/quality/regression', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ role: 'ADMIN' }),
      });
      f128Log('QUALITY_REGRESSION_132', await res.json());
    }

    async function runQuality132PerfUI() {
      const res = await fetch('/api/v1/external-beta-128/quality/performance', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ role: 'ADMIN', levels: [1, 5, 10, 20] }),
      });
      f128Log('QUALITY_PERF_132', await res.json());
    }

""" + JS_ANCHOR

if "async function runQuality132RegressionUI" not in html:
    assert JS_ANCHOR in html, "JS_ANCHOR not found"
    html = html.replace(JS_ANCHOR, JS_132, 1)

SHOWCASE_PATH.write_text(html, encoding="utf-8")
INDEX_PATH.write_text(html, encoding="utf-8")
print("Patched platform_showcase.html and synced index.html for Fase 132.")
