from pathlib import Path

SHOWCASE_PATH = Path("d:/proyectos/webcams/platform_showcase.html")
INDEX_PATH = Path("d:/proyectos/webcams/index.html")

html = SHOWCASE_PATH.read_text(encoding="utf-8")

BTN_ANCHOR = """            <button id="f134-btn-hosting-matrix" onclick="loadDeploy134MatrixUI()" class="px-4 py-2 rounded-xl bg-[#243149] hover:bg-slate-700 text-[#F4F7FC] text-xs font-bold cursor-pointer">
              ☁️ Matriz Hosting Gratuito
            </button>"""
BTN_NEW = BTN_ANCHOR + """
            <button id="f135-btn-start" onclick="onboarding135ActionUI('START')" class="px-4 py-2 rounded-xl bg-[#35C98C] hover:bg-emerald-400 text-[#101827] text-xs font-bold cursor-pointer">
              🎓 Iniciar Bienvenida 116.0
            </button>
            <button id="f135-btn-next" onclick="onboarding135ActionUI('NEXT')" class="px-4 py-2 rounded-xl bg-[#4385F5] hover:bg-blue-500 text-[#F4F7FC] text-xs font-bold cursor-pointer">
              ➡ Siguiente Paso
            </button>
            <button id="f135-btn-skip" onclick="onboarding135ActionUI('SKIP')" class="px-4 py-2 rounded-xl bg-[#243149] hover:bg-slate-700 text-[#B8C5D8] text-xs font-bold cursor-pointer">
              ⏭ Omitir Tutorial
            </button>"""
if 'f135-btn-start' not in html:
    assert BTN_ANCHOR in html, "BTN_ANCHOR not found"
    html = html.replace(BTN_ANCHOR, BTN_NEW, 1)

JS_ANCHOR = "    async function loadInfraStreamingOverviewUI() {"
JS_135 = """    async function onboarding135ActionUI(action) {
      const role = document.getElementById('f128-role')?.value || 'MODEL';
      const userId = `ob-${role.toLowerCase()}-135`;
      const res = await fetch('/api/v1/external-beta-128/onboarding/action', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ role, userId, action }),
      });
      const json = await res.json();
      f128Log(`ONBOARDING_${action}_135`, json);
    }

""" + JS_ANCHOR

if "async function onboarding135ActionUI" not in html:
    assert JS_ANCHOR in html, "JS_ANCHOR not found"
    html = html.replace(JS_ANCHOR, JS_135, 1)

SHOWCASE_PATH.write_text(html, encoding="utf-8")
INDEX_PATH.write_text(html, encoding="utf-8")
print("Patched platform_showcase.html and synced index.html for Fase 135.")
