import pathlib

p = pathlib.Path("platform_showcase.html")
text = p.read_text(encoding="utf-8")

btn_anchor = """            <button id="f137-btn-audit" onclick="runButton137AuditUI()" class="f136-touch-target px-4 py-2 rounded-xl bg-[#8765E8] hover:bg-violet-500 text-[#F4F7FC] text-xs font-bold cursor-pointer">
              🔘 Auditoría Botones 118.0
            </button>"""
btn_insert = """            <button id="f137-btn-audit" onclick="runButton137AuditUI()" class="f136-touch-target px-4 py-2 rounded-xl bg-[#8765E8] hover:bg-violet-500 text-[#F4F7FC] text-xs font-bold cursor-pointer">
              🔘 Auditoría Botones 118.0
            </button>
            <button id="f138-btn-quality-gate" onclick="runQualityGate138UI()" class="f136-touch-target px-4 py-2 rounded-xl bg-[#11B981] hover:bg-emerald-500 text-[#090B12] text-xs font-bold cursor-pointer">
              ✅ Quality Gate 119.0
            </button>"""

assert btn_anchor in text, "btn_anchor not found"
if 'id="f138-btn-quality-gate"' not in text:
    text = text.replace(btn_anchor, btn_insert, 1)

js_anchor = "    async function loadInfraStreamingOverviewUI() {"
js_insert = """    async function runQualityGate138UI() {
      try {
        const res = await fetch('/api/v1/external-beta-128/quality-gate-119', {
          headers: f128Headers()
        });
        const data = await res.json();
        f128Log('QUALITY_GATE_138', data);
      } catch (err) {
        f128Log('QUALITY_GATE_138_ERR', { error: err.message });
      }
    }

    async function loadInfraStreamingOverviewUI() {"""

assert js_anchor in text, "js_anchor not found"
if "async function runQualityGate138UI()" not in text:
    text = text.replace(js_anchor, js_insert, 1)

p.write_text(text, encoding="utf-8")
pathlib.Path("index.html").write_text(text, encoding="utf-8")
print("Patched platform_showcase.html and synced index.html for Fase 138.")
