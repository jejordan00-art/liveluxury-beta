from pathlib import Path

SHOWCASE_PATH = Path("d:/proyectos/webcams/platform_showcase.html")
INDEX_PATH = Path("d:/proyectos/webcams/index.html")

html = SHOWCASE_PATH.read_text(encoding="utf-8")

BTN_ANCHOR = """            <button id="f132-btn-perf" onclick="runQuality132PerfUI()" class="px-4 py-2 rounded-xl bg-[#4385F5] hover:bg-blue-500 text-[#F4F7FC] text-xs font-bold cursor-pointer">
              ⚡ Rendimiento (1-20)
            </button>"""
BTN_NEW = BTN_ANCHOR + """
            <button id="f133-btn-health" onclick="loadOps133HealthUI()" class="px-4 py-2 rounded-xl bg-[#29C7B8] hover:bg-teal-400 text-[#101827] text-xs font-bold cursor-pointer">
              🩺 Salud Real 114.0
            </button>
            <button id="f133-btn-sim10" onclick="runOps133Sim10UI()" class="px-4 py-2 rounded-xl bg-[#8765E8] hover:bg-violet-500 text-[#F4F7FC] text-xs font-bold cursor-pointer">
              🛡️ Simular 10 Incidentes
            </button>
            <button id="f133-btn-unsafe-403" onclick="testOps133Unsafe403UI()" class="px-4 py-2 rounded-xl bg-[#F27785]/25 border border-[#F27785]/50 text-[#F27785] text-xs font-bold cursor-pointer">
              🚫 Bloquear Rec. Financiera (403)
            </button>"""
if 'f133-btn-health' not in html:
    assert BTN_ANCHOR in html, "BTN_ANCHOR not found"
    html = html.replace(BTN_ANCHOR, BTN_NEW, 1)

JS_ANCHOR = "    async function loadInfraStreamingOverviewUI() {"
JS_133 = """    async function loadOps133HealthUI() {
      const res = await fetch('/api/v1/realtime-ops-133/health?role=ADMIN');
      f128Log('OPS_HEALTH_133', await res.json());
    }

    async function runOps133Sim10UI() {
      const res = await fetch('/api/v1/realtime-ops-133/simulate-10', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ role: 'ADMIN' }),
      });
      f128Log('OPS_SIM10_133', await res.json());
    }

    async function testOps133Unsafe403UI() {
      const res = await fetch('/api/v1/realtime-ops-133/recover', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ role: 'ADMIN', action: 'DUPLICATE_TIP_TX' }),
      });
      f128Log('OPS_UNSAFE_BLOCKED_403', await res.json());
    }

""" + JS_ANCHOR

if "async function loadOps133HealthUI" not in html:
    assert JS_ANCHOR in html, "JS_ANCHOR not found"
    html = html.replace(JS_ANCHOR, JS_133, 1)

SHOWCASE_PATH.write_text(html, encoding="utf-8")
INDEX_PATH.write_text(html, encoding="utf-8")
print("Patched platform_showcase.html and synced index.html for Fase 133.")
