import re
import pathlib

html = pathlib.Path('platform_showcase.html').read_text(encoding='utf-8')
views = set(re.findall(r'id="view-([a-z0-9-]+)"', html))
switched = set(re.findall(r"switchView\('([a-z0-9-]+)'", html))
missing = sorted(switched - views)

# Check onclick function calls have matching function definitions in the HTML
onclick_fns = set(re.findall(r'onclick="([a-zA-Z0-9_]+)\(', html))
defined_fns = set(re.findall(r'(?:async\s+)?function\s+([a-zA-Z0-9_]+)\s*\(', html))
# Also check window.fn = or const fn =
assigned_fns = set(re.findall(r'(?:window\.|const\s+|let\s+)([a-zA-Z0-9_]+)\s*=\s*(?:async\s+)?(?:function|\()', html))
all_defined = defined_fns | assigned_fns
missing_fns = sorted(fn for fn in onclick_fns if fn not in all_defined and fn not in {'switchView', 'alert', 'confirm'})

print('total_views:', len(views))
print('total_switchView_targets:', len(switched))
print('missing_views:', missing)
print('total_onclick_fns:', len(onclick_fns))
print('missing_onclick_fns:', missing_fns)
