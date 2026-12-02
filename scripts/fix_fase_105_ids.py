#!/usr/bin/env python3
"""
Renames gp- IDs inside Fase 105 view/JS to gpp- to eliminate duplicate DOM ID collision
"""
import shutil

with open('platform_showcase.html', 'r', encoding='utf-8') as f:
    html = f.read()

replacements = [
    ('id="gp-btn-run-26-scenarios"', 'id="gpp-btn-run-26-scenarios"'),
    ('id="gp-role-select"', 'id="gpp-role-select"'),
    ('id="gp-country-select"', 'id="gpp-country-select"'),
    ('id="gp-btn-test-stripe"', 'id="gpp-btn-test-stripe"'),
    ('id="gp-copilot-input"', 'id="gpp-copilot-input"'),
    ('id="gp-btn-copilot"', 'id="gpp-btn-copilot"'),
    ('id="gp-providers-grid"', 'id="gpp-providers-grid"'),
    ('id="gp-country-result"', 'id="gpp-country-result"'),
    ('id="gp-copilot-out"', 'id="gpp-copilot-out"'),
    ('id="gp-demo-terminal"', 'id="gpp-demo-terminal"'),
    ("getElementById('gp-role-select')", "getElementById('gpp-role-select')"),
    ("getElementById('gp-providers-grid')", "getElementById('gpp-providers-grid')"),
    ("getElementById('gp-country-select')", "getElementById('gpp-country-select')"),
    ("getElementById('gp-country-result')", "getElementById('gpp-country-result')"),
    ("getElementById('gp-copilot-input')", "getElementById('gpp-copilot-input')"),
    ("getElementById('gp-copilot-out')", "getElementById('gpp-copilot-out')"),
    ("getElementById('gp-demo-terminal')", "getElementById('gpp-demo-terminal')"),
]

for old, new in replacements:
    html = html.replace(old, new)

with open('platform_showcase.html', 'w', encoding='utf-8') as f:
    f.write(html)

shutil.copyfile('platform_showcase.html', 'index.html')
print("Renamed Fase 105 DOM IDs from gp-* to gpp-* and synced index.html")
