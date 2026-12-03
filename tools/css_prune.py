"""Remove CSS selectors that reference classes no longer used in the HTML/JS."""
import re, glob, sys

html = ''.join(open(f).read() for f in glob.glob('*.html'))
js = ''.join(open(f).read() for f in glob.glob('js/*.js'))

def used(c):
    return re.search(r'(class="[^"]*\b%s\b|[\'".]%s\b|classList\.\w+\([\'"]%s)' % (c, c, c), html + js)

def prune_block(css):
    out, i, n = [], 0, len(css)
    while i < n:
        while i < n and css[i].isspace():
            out.append(css[i]); i += 1
        if i >= n: break
        if css.startswith('/*', i):
            j = css.index('*/', i) + 2; out.append(css[i:j]); i = j; continue
        j = css.find('{', i)
        if j < 0: out.append(css[i:]); break
        head = css[i:j]
        # find matching brace
        depth, k = 0, j
        while True:
            if css[k] == '{': depth += 1
            elif css[k] == '}':
                depth -= 1
                if depth == 0: break
            k += 1
        body = css[j + 1:k]
        h = head.strip()
        if h.startswith('@media') or h.startswith('@supports'):
            inner = prune_block(body)
            if inner.strip(): out.append(head + '{' + inner + '}')
        elif h.startswith('@'):
            out.append(css[i:k + 1])
        else:
            sels = [s for s in head.split(',')]
            keep = [s for s in sels if all(used(c) for c in re.findall(r'\.([a-zA-Z][\w-]*)', s))]
            if keep: out.append(','.join(keep) + '{' + body + '}')
        i = k + 1
    return ''.join(out)

for f in sys.argv[1:]:
    s = open(f).read(); p = prune_block(s)
    p = re.sub(r'/\*[^*]*\*/\s*(?=/\*|$)', '', p)  # drop comments left without rules
    p = re.sub(r'\n{3,}', '\n\n', p)
    open(f, 'w').write(p)
    print(f, len(s), '->', len(p))
