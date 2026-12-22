#!/usr/bin/env python3
"""修復 InkWord 檔案在複製過程中被注入的空格與被拆開的運算子。

用法：
    python3 fix-encoding.py src-tauri/src/lib.rs src-tauri/capabilities/default.json
    python3 fix-encoding.py --all          # 掃描整個專案
"""
import sys
import pathlib

# 被拆開的雙字元運算子 → 還原
OPS = [
    ('= >', '=>'), ('& &', '&&'), ('| |', '||'), ('! =', '!='),
    ('= =', '=='), ('> =', '>='), ('< =', '<='), ('- >', '->'),
    (': :', '::'), ('+ =', '+='), ('- =', '-='), ('* =', '*='),
    ('/ =', '/='), ('. .', '..'),
]

# 這些副檔名的字串尾隨空格幾乎都是被注入的，可安全移除
STRIP_SPACE_EXT = {'.rs', '.json', '.toml'}
# 這些只修運算子（字串尾空格可能是刻意的，例如 '— 阿羅 · '）
OPS_ONLY_EXT = {'.js', '.mjs', '.ts'}
SKIP_EXT = {'.html', '.md', '.png', '.ico', '.lock'}


def repair(src: str, strip_space: bool):
    out = []
    i = 0
    n = len(src)
    quote = None
    n_str = 0
    n_op = 0

    while i < n:
        ch = src[i]

        if quote:
            if ch == '\\' and i + 1 < n:
                out.append(src[i:i + 2])
                i += 2
                continue
            if ch == quote:
                if strip_space:
                    while out and out[-1] == ' ':
                        out.pop()
                        n_str += 1
                out.append(ch)
                quote = None
                i += 1
                continue
            out.append(ch)
            i += 1
            continue

        if ch == '"':
            quote = ch
            out.append(ch)
            i += 1
            continue

        hit = False
        for bad, good in OPS:
            if src.startswith(bad, i):
                out.append(good)
                i += len(bad)
                n_op += 1
                hit = True
                break
        if hit:
            continue

        out.append(ch)
        i += 1

    return ''.join(out), n_str, n_op


def handle(path: pathlib.Path):
    ext = path.suffix.lower()
    if ext in SKIP_EXT:
        return None
    if ext not in STRIP_SPACE_EXT and ext not in OPS_ONLY_EXT:
        return None
    try:
        src = path.read_text(encoding='utf-8')
    except (UnicodeDecodeError, OSError) as e:
        print(f'  跳過 {path}（{e}）')
        return None

    fixed, n_str, n_op = repair(src, ext in STRIP_SPACE_EXT)
    if fixed == src:
        print(f'  ✓ {path}  本來就乾淨')
        return False

    path.write_text(fixed, encoding='utf-8')
    bits = []
    if n_op:
        bits.append(f'{n_op} 個運算子')
    if n_str:
        bits.append(f'{n_str} 個字串尾空格')
    print(f'  ✚ {path}  已修：' + '、'.join(bits))
    return True


def main():
    args = sys.argv[1:]
    if not args:
        print(__doc__)
        return 1

    if args == ['--all']:
        root = pathlib.Path('.')
        targets = [
            p for p in root.rglob('*')
            if p.is_file()
            and 'node_modules' not in p.parts
            and 'target' not in p.parts
            and '.git' not in p.parts
        ]
    else:
        targets = [pathlib.Path(a) for a in args]

    changed = 0
    scanned = 0
    for p in sorted(targets):
        if not p.is_file():
            print(f'  找不到 {p}')
            continue
        r = handle(p)
        if r is not None:
            scanned += 1
            if r:
                changed += 1

    print(f'\n掃描 {scanned} 個檔案，修正 {changed} 個。')
    return 0


if __name__ == '__main__':
    sys.exit(main())