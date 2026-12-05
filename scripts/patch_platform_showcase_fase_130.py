from pathlib import Path

SHOWCASE_PATH = Path("d:/proyectos/webcams/platform_showcase.html")
INDEX_PATH = Path("d:/proyectos/webcams/index.html")

html = SHOWCASE_PATH.read_text(encoding="utf-8")

BTN_ANCHOR = """            <button id="f128-btn-six-role" onclick="runExternalBeta128SixRoleUI()" class="px-4 py-2 rounded-xl bg-[#35C98C] hover:bg-emerald-400 text-[#101827] text-xs font-bold cursor-pointer">
              ✅ Validar 6 Roles (6/6)
            </button>"""
BTN_NEW = BTN_ANCHOR + """
            <button id="f130-btn-gonogo" onclick="evaluateBeta130GoNoGoUI()" class="px-4 py-2 rounded-xl bg-[#F5BE62] hover:bg-amber-300 text-[#101827] text-xs font-bold cursor-pointer">
              🚦 Dictamen Go/No-Go 111.0
            </button>"""
if 'f130-btn-gonogo' not in html:
    assert BTN_ANCHOR in html, "BTN_ANCHOR not found"
    html = html.replace(BTN_ANCHOR, BTN_NEW, 1)

CARD_ANCHOR = """          <button id="f128-btn-record-run" onclick="recordExternalBeta128RunUI()" class="w-full px-3 py-2 rounded-xl bg-[#8765E8] text-[#F4F7FC] text-xs font-bold cursor-pointer">
            📝 Registrar Prueba (LOCALHOST_EMULATED)
          </button>"""
CARD_NEW = CARD_ANCHOR + """
          <div class="pt-2 border-t border-slate-800 space-y-2">
            <div class="text-xs font-semibold text-[#B8C5D8]">Encuesta Breve de Usabilidad (Sin PII)</div>
            <input id="f130-fb-suggestion" type="text" placeholder="¿Qué mejorarías?" class="w-full rounded-xl bg-[#101827] border border-slate-700 px-3 py-2 text-xs text-[#F4F7FC]" />
            <button id="f130-btn-feedback" onclick="submitBeta130FeedbackUI()" class="w-full px-3 py-2 rounded-xl bg-[#29C7B8] text-[#101827] text-xs font-bold cursor-pointer">
              💬 Enviar Feedback Beta
            </button>
          </div>"""
if 'f130-btn-feedback' not in html:
    assert CARD_ANCHOR in html, "CARD_ANCHOR not found"
    html = html.replace(CARD_ANCHOR, CARD_NEW, 1)

JS_ANCHOR = "    async function loadInfraStreamingOverviewUI() {"
JS_130 = """    async function evaluateBeta130GoNoGoUI() {
      const res = await fetch('/api/v1/external-beta-128/go-no-go?role=ADMIN');
      f128Log('GO_NO_GO_130', await res.json());
    }

    async function submitBeta130FeedbackUI() {
      const improvementSuggestion = (document.getElementById('f130-fb-suggestion')?.value || '').trim();
      const role = document.getElementById('f128-role')?.value || 'VIEWER';
      const devicePlatform = document.getElementById('f128-device')?.value || 'Android';
      const res = await fetch('/api/v1/external-beta-128/feedback', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ role, devicePlatform, browser: navigator.userAgent.slice(0, 32), completedTask: true, easyToFind: true, improvementSuggestion }),
      });
      f128Log('BETA_FEEDBACK_130', await res.json());
    }

""" + JS_ANCHOR

if "async function evaluateBeta130GoNoGoUI" not in html:
    assert JS_ANCHOR in html, "JS_ANCHOR not found"
    html = html.replace(JS_ANCHOR, JS_130, 1)

SHOWCASE_PATH.write_text(html, encoding="utf-8")
INDEX_PATH.write_text(html, encoding="utf-8")
print("Patched platform_showcase.html and synced index.html for Fase 130.")
