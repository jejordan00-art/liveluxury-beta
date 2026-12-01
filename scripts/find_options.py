with open('platform_showcase.html', 'r', encoding='utf-8') as f:
    lines = f.readlines()
for i, l in enumerate(lines):
    if 'creator-profile' in l and '<option' in l:
        print(f"Found option at line {i}: {l.strip()}")
        for j in range(max(0, i - 5), min(i + 5, len(lines))):
            print(f"{j}: {lines[j]}", end='')
