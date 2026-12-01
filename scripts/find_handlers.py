with open('platform_showcase.html', 'r', encoding='utf-8') as f:
    lines = f.readlines()
for i, l in enumerate(lines):
    if 'creator-profile' in l and ('switchView' in l or 'case' in l):
        print(f"Line {i}: {l.strip()}")
