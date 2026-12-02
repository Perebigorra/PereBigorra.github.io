"""Extract translatable strings from the English pages, in order of appearance."""
import re, json, sys
PAGES = ['index', 'cupra', 'okasional', 'moona', 'eae']
ATTRS = ('alt', 'aria-label', 'title', 'content')
SKIP_ATTR_VALUES = re.compile(r'^(https?:|width=|summary|website|noindex|#|[\d\s.,%+€<>/&;-]*$)')
def tokens(html):
    return re.split(r'(<[^>]+>)', html)
def strings(html):
    out = []
    skip = None
    for t in tokens(html):
        if t.startswith('<'):
            m = re.match(r'<(/?)(\w+)', t)
            if m:
                tag = m.group(2).lower()
                if not m.group(1) and tag in ('script', 'style', 'svg') and not t.endswith('/>'):
                    skip = tag; continue
                if m.group(1) and tag == skip:
                    skip = None; continue
            if skip: continue
            for a, v in re.findall(r'\s(%s)="([^"]*)"' % '|'.join(ATTRS), t):
                if a == 'content' and not re.search(r'name="description"|property="og:(title|description)"', t):
                    continue
                v2 = ' '.join(v.split())
                if v2 and re.search('[A-Za-z]{2}', v2) and not SKIP_ATTR_VALUES.match(v2):
                    out.append(v2)
        else:
            if skip: continue
            s = ' '.join(t.split())
            if s and re.search('[A-Za-z]{2}', s):
                out.append(s)
    return out
if __name__ == '__main__':
    seen = set(); allp = {}
    for p in PAGES:
        lst = []
        for s in strings(open(p + '.html', encoding='utf-8').read()):
            if s not in seen:
                seen.add(s); lst.append(s)
        allp[p] = lst
    json.dump(allp, open('tools/strings_en.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print({k: len(v) for k, v in allp.items()}, sum(len(v) for v in allp.values()))
