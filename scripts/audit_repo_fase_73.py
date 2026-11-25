# -*- coding: utf-8 -*-
"""
Real Static Codebase & Dependency Audit for Fase 73.
Measures real TS files, lines, largest files, duplicate helpers in main.ts,
circular dependencies, and package.json dependencies.
"""

import json
import os
import re

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
API_SRC = os.path.join(ROOT_DIR, "apps", "api", "src")


def audit():
    ts_src = []
    ts_tests = []
    total_src_lines = 0
    imports_map = {}

    for dp, _, fns in os.walk(API_SRC):
        for fn in fns:
            if not fn.endswith(".ts"):
                continue
            full = os.path.join(dp, fn)
            rel = os.path.relpath(full, ROOT_DIR).replace("\\", "/")
            with open(full, "r", encoding="utf-8", errors="ignore") as f:
                txt = f.read()
            lines = txt.count("\n") + 1
            if fn.endswith(".test.ts"):
                ts_tests.append((lines, rel))
            else:
                total_src_lines += lines
                ts_src.append((lines, rel))
                imps = re.findall(r"from\s+['\"](\.[^'\"]+)['\"]", txt)
                resolved = []
                for imp in imps:
                    target = os.path.normpath(os.path.join(dp, imp))
                    resolved.append(os.path.relpath(target, ROOT_DIR).replace("\\", "/"))
                imports_map[rel] = resolved

    # Detect circular dependencies (DFS)
    cycles = []
    visited = set()
    stack = set()

    def dfs(node, path):
        visited.add(node)
        stack.add(node)
        for nxt in imports_map.get(node, []):
            if nxt in stack:
                cycles.append(path + [nxt])
            elif nxt not in visited and nxt in imports_map:
                dfs(nxt, path + [nxt])
        stack.remove(node)

    for n in imports_map:
        if n not in visited:
            dfs(n, [n])

    # Check exact helper duplication in main.ts
    main_path = os.path.join(API_SRC, "main.ts")
    with open(main_path, "r", encoding="utf-8") as f:
        main_txt = f.read()

    parse_calls = len(re.findall(r"\bparseJsonBody\s*\(", main_txt))
    read_calls = len(re.findall(r"\breadJsonBody\s*\(", main_txt))
    send_calls = len(re.findall(r"\bsendJson\s*\(", main_txt))

    with open(os.path.join(ROOT_DIR, "package.json"), "r", encoding="utf-8") as f:
        pkg = json.load(f)

    ts_src.sort(reverse=True)
    result = {
        "ts_src_files": len(ts_src),
        "ts_test_files": len(ts_tests),
        "total_src_lines": total_src_lines,
        "top_5_largest_files": ts_src[:5],
        "circular_dependencies_count": len(cycles),
        "circular_dependencies": cycles[:5],
        "main_ts_helpers": {
            "parseJsonBody_occurrences": parse_calls,
            "readJsonBody_occurrences": read_calls,
            "sendJson_occurrences": send_calls,
        },
        "dependencies": pkg.get("dependencies", {}),
        "devDependencies": pkg.get("devDependencies", {}),
    }
    print(json.dumps(result, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    audit()
