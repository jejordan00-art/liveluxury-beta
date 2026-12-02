#!/usr/bin/env python3
"""
Restores gp-providers-grid for the earlier view (line ~18345) and sets unique f105-providers-grid for Fase 105
"""
import shutil

with open('platform_showcase.html', 'r', encoding='utf-8') as f:
    html = f.read()

# 1. Restore earlier view's original IDs
html = html.replace(
    '<div id="gpp-providers-grid" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols',
    '<div id="gp-providers-grid" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols',
    1
)
# Restore earlier JS lookup (the first occurrence)
idx1 = html.find("const grid = document.getElementById('gpp-providers-grid');")
if idx1 != -1:
    html = html[:idx1] + "const grid = document.getElementById('gp-providers-grid');" + html[idx1 + len("const grid = document.getElementById('gpp-providers-grid');"):]

# 2. Set unique f105-providers-grid for Fase 105
html = html.replace(
    '<div id="gpp-providers-grid" class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs"></div>',
    '<div id="f105-providers-grid" class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs"></div>',
    1
)
html = html.replace(
    "const grid = document.getElementById('gpp-providers-grid');",
    "const grid = document.getElementById('f105-providers-grid');",
    1
)

with open('platform_showcase.html', 'w', encoding='utf-8') as f:
    f.write(html)

shutil.copyfile('platform_showcase.html', 'index.html')
print("Fixed unique f105-providers-grid and restored earlier gp-providers-grid")
