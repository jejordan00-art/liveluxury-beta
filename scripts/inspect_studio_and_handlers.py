with open('platform_showcase.html', 'r', encoding='utf-8') as f:
    lines = f.readlines()

print("--- Around line 2610 (Studio shortcuts) ---")
for j in range(2600, 2625):
    if j < len(lines):
        print(f"{j}: {lines[j]}", end='')

print("\n--- Around line 45669 ---")
for j in range(45660, 45685):
    if j < len(lines):
        print(f"{j}: {lines[j]}", end='')
