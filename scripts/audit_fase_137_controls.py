import re
from pathlib import Path

html = Path("d:/proyectos/webcams/platform_showcase.html").read_text(encoding="utf-8")

views = set(re.findall(r'id="view-([a-z0-9-]+)"', html))
switched = set(re.findall(r"switchView\('([a-z0-9-]+)'", html))
missing_views = sorted(switched - views)

onclick_fns = set(re.findall(r'onclick="([a-zA-Z0-9_]+)\(', html))
defined_fns = set(re.findall(r'(?:async\s+)?function\s+([a-zA-Z0-9_]+)\s*\(', html))
assigned_fns = set(re.findall(r'(?:window\.|const\s+|let\s+)([a-zA-Z0-9_]+)\s*=\s*(?:async\s+)?(?:function|\()', html))
missing_fns = sorted(fn for fn in onclick_fns if fn not in (defined_fns | assigned_fns) and fn not in {'switchView', 'alert', 'confirm'})

buttons = re.findall(r'<button\b([^>]*)>', html, flags=re.IGNORECASE)
unwired_buttons = []
for idx, line in enumerate(html.splitlines(), 1):
    for m in re.finditer(r'<button\b([^>]*)>', line, flags=re.IGNORECASE):
        b = m.group(1)
        if not any(k in b for k in ['onclick=', 'type="submit"', "type='submit'", 'id=', 'data-']):
            unwired_buttons.append((idx, b[:80]))

forms = re.findall(r'<form\b([^>]*)>', html, flags=re.IGNORECASE)

print(f"total_views={len(views)} missing_views={missing_views}")
print(f"total_onclick_fns={len(onclick_fns)} missing_onclick_fns={missing_fns}")
print(f"total_buttons={len(buttons)} unwired_buttons={len(unwired_buttons)}")
for ln, txt in unwired_buttons:
    print(f"  L{ln}: {txt}")
print(f"total_forms={len(forms)}")
