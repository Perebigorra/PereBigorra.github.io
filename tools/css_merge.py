"""Remove CSS declarations overridden by a later rule with the same selector (same @media level).
Usage: python3 tools/css_merge.py css/*.css"""
import re, sys

def parse(css):
    items, i, n = [], 0, len(css)
    while i < n:
        if css[i].isspace(): i += 1; continue
        if css.startswith('/*', i):
            j = css.index('*/', i) + 2; items.append(['c', css[i:j]]); i = j; continue
        j = css.index('{', i); head = css[i:j].strip()
        d, k = 0, j
        while True:
            if css[k] == '{': d += 1
            elif css[k] == '}':
                d -= 1
                if d == 0: break
            k += 1
        body = css[j+1:k]
        if head.startswith(('@media', '@supports')): items.append(['a', head, parse(body)])
        elif head.startswith('@'): items.append(['raw', css[i:k+1]])
        else: items.append(['r', head, decls(body)])
        i = k + 1
    return items

def decls(body):
    out, depth, cur = [], 0, ''
    for ch in body:
        if ch == '(': depth += 1
        if ch == ')': depth -= 1
        if ch == ';' and depth == 0:
            if cur.strip(): out.append(cur.strip())
            cur = ''
        else: cur += ch
    if cur.strip(): out.append(cur.strip())
    return [[d.split(':', 1)[0].strip(), d.split(':', 1)[1].strip()] for d in out if ':' in d]

norm = lambda s: re.sub(r'\s+', ' ', s).strip()
toks = lambda s: set(re.findall(r'[.#][\w-]+', s)) or {s}
def flat(items):
    for it in items:
        if it[0] == 'r': yield it
        elif it[0] == 'a': yield from flat(it[2])

def merge(items):
    """Drop declarations that a later rule with the same selector (same @media level) redeclares.
    Always safe: the later rule has the same specificity and comes later, so it already wins."""
    idx_by = {}
    for i, it in enumerate(items):
        if it[0] == 'r': idx_by.setdefault(norm(it[1]), []).append(i)
    for key, idxs in idx_by.items():
        for n, i in enumerate(idxs):
            later = {p for j in idxs[n+1:] for p, v in items[j][2]}
            items[i][2] = [[p, v] for p, v in items[i][2] if p not in later or v.endswith('!important')]
    out = []
    for it in items:
        if it[0] == 'r' and not it[2]: continue
        if it[0] == 'a': it[2] = merge(it[2])
        out.append(it)
    return out

def emit(items):
    s = []
    for it in items:
        if it[0] in ('c', 'raw'): s.append(it[1])
        elif it[0] == 'r': s.append(it[1] + '{' + ';'.join(f'{p}:{v}' for p, v in it[2]) + '}')
        else:
            inner = emit(it[2]).replace('\n', '')
            if inner.strip(): s.append(it[1] + '{' + inner + '}')
    return '\n'.join(s)

for f in sys.argv[1:]:
    src = open(f).read()
    out = emit(merge(parse(src))) + '\n'
    out = re.sub(r'(/\*[^*]*\*/\n)+(?=/\*)', '', out)
    open(f, 'w').write(out)
    print(f, len(src), '->', len(out))
