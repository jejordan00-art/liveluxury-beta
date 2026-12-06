from pathlib import Path

SHOWCASE_PATH = Path("d:/proyectos/webcams/platform_showcase.html")
INDEX_PATH = Path("d:/proyectos/webcams/index.html")

html = SHOWCASE_PATH.read_text(encoding="utf-8")

BTN_ANCHOR = """            <button id="f130-btn-gonogo" onclick="evaluateBeta130GoNoGoUI()" class="px-4 py-2 rounded-xl bg-[#F5BE62] hover:bg-amber-300 text-[#101827] text-xs font-bold cursor-pointer">
              🚦 Dictamen Go/No-Go 111.0
            </button>"""
BTN_NEW = BTN_ANCHOR + """
            <button id="f131-btn-campaign" onclick="createPilot131CampaignUI()" class="px-4 py-2 rounded-xl bg-[#8765E8] hover:bg-violet-500 text-[#F4F7FC] text-xs font-bold cursor-pointer">
              🚀 Crear Campaña Piloto
            </button>
            <button id="f131-btn-export" onclick="exportPilot131SummaryUI()" class="px-4 py-2 rounded-xl bg-[#243149] hover:bg-slate-700 text-[#F4F7FC] text-xs font-bold cursor-pointer">
              📤 Exportar Resumen
            </button>"""
if 'f131-btn-campaign' not in html:
    assert BTN_ANCHOR in html, "BTN_ANCHOR not found"
    html = html.replace(BTN_ANCHOR, BTN_NEW, 1)

JS_ANCHOR = "    async function loadInfraStreamingOverviewUI() {"
JS_131 = """    async function createPilot131CampaignUI() {
      const res = await fetch('/api/v1/external-beta-128/pilot/campaign', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ role: 'ADMIN', name: 'Piloto Externo 112.0' }),
      });
      f128Log('PILOT_CAMPAIGN_131', await res.json());
    }

    async function exportPilot131SummaryUI() {
      const res = await fetch('/api/v1/external-beta-128/pilot/export?role=ADMIN');
      f128Log('PILOT_EXPORT_131', await res.json());
    }

""" + JS_ANCHOR

if "async function createPilot131CampaignUI" not in html:
    assert JS_ANCHOR in html, "JS_ANCHOR not found"
    html = html.replace(JS_ANCHOR, JS_131, 1)

SHOWCASE_PATH.write_text(html, encoding="utf-8")
INDEX_PATH.write_text(html, encoding="utf-8")
print("Patched platform_showcase.html and synced index.html for Fase 131.")
