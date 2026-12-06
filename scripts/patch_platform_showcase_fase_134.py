from pathlib import Path

SHOWCASE_PATH = Path("d:/proyectos/webcams/platform_showcase.html")
INDEX_PATH = Path("d:/proyectos/webcams/index.html")

html = SHOWCASE_PATH.read_text(encoding="utf-8")

BTN_ANCHOR = """            <button id="f133-btn-unsafe-403" onclick="testOps133Unsafe403UI()" class="px-4 py-2 rounded-xl bg-[#F27785]/25 border border-[#F27785]/50 text-[#F27785] text-xs font-bold cursor-pointer">
              🚫 Bloquear Rec. Financiera (403)
            </button>"""
BTN_NEW = BTN_ANCHOR + """
            <button id="f134-btn-deploy-status" onclick="loadDeploy134StatusUI()" class="px-4 py-2 rounded-xl bg-[#4385F5] hover:bg-blue-500 text-[#F4F7FC] text-xs font-bold cursor-pointer">
              🌐 Estado Despliegue 115.0
            </button>
            <button id="f134-btn-hosting-matrix" onclick="loadDeploy134MatrixUI()" class="px-4 py-2 rounded-xl bg-[#243149] hover:bg-slate-700 text-[#F4F7FC] text-xs font-bold cursor-pointer">
              ☁️ Matriz Hosting Gratuito
            </button>"""
if 'f134-btn-deploy-status' not in html:
    assert BTN_ANCHOR in html, "BTN_ANCHOR not found"
    html = html.replace(BTN_ANCHOR, BTN_NEW, 1)

JS_ANCHOR = "    async function loadInfraStreamingOverviewUI() {"
JS_134 = """    async function loadDeploy134StatusUI() {
      const res = await fetch('/api/v1/realtime-ops-133/deployment?role=ADMIN');
      f128Log('DEPLOY_STATUS_134', await res.json());
    }

    async function loadDeploy134MatrixUI() {
      const res = await fetch('/api/v1/realtime-ops-133/deployment/hosting-matrix?role=ADMIN');
      f128Log('HOSTING_MATRIX_134', await res.json());
    }

""" + JS_ANCHOR

if "async function loadDeploy134StatusUI" not in html:
    assert JS_ANCHOR in html, "JS_ANCHOR not found"
    html = html.replace(JS_ANCHOR, JS_134, 1)

SHOWCASE_PATH.write_text(html, encoding="utf-8")
INDEX_PATH.write_text(html, encoding="utf-8")
print("Patched platform_showcase.html and synced index.html for Fase 134.")
