with open('platform_showcase.html', 'r', encoding='utf-8') as f:
    lines = f.readlines()
for i, l in enumerate(lines):
    if 'id="platform-tool-select"' in l:
        print(f"Found select at line {i}")
        for j in range(i, min(i + 35, len(lines))):
            print(lines[j], end='')
        break
