"""Build /ca/ and /es/ versions of the site from the English pages.

Usage: python3 tools/i18n_build.py
- Translates text nodes and alt/aria-label/title/meta content using tools/i18n_<lang>.json
  (keys are the English strings with whitespace collapsed).
- Rewrites relative asset paths (assets/, css/, js/, cv/) to ../ and updates lang, og:url and hreflang.
- Rewrites the language selector (between <!--lang--> and <!--/lang-->) for every page, English included.
"""
import re, json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from i18n_extract import PAGES, ATTRS, tokens

BASE = 'https://perebigorra.github.io/'
LANGS = {'en': ('EN', 'English'), 'ca': ('CA', 'Català'), 'es': ('ES', 'Español')}
LOCALE = {'en': 'en_GB', 'ca': 'ca_ES', 'es': 'es_ES'}
LABEL = {'en': 'Language', 'ca': 'Idioma', 'es': 'Idioma'}


def page_file(p):
    return p + '.html'


def page_url(lang, p):
    path = '' if p == 'index' else page_file(p)
    return BASE + ('' if lang == 'en' else lang + '/') + path


def href(from_lang, to_lang, p):
    up = '' if from_lang == 'en' else '../'
    sub = '' if to_lang == 'en' else to_lang + '/'
    return up + sub + page_file(p)


def selector(lang, p):
    items = []
    for code, (short, name) in LANGS.items():
        cur = ' aria-current="true"' if code == lang else ''
        items.append(f'<a href="{href(lang, code, p)}" hreflang="{code}" lang="{code}"{cur}>{name}<span>{short}</span></a>')
    return (f'<!--lang--><details class="lang"><summary class="ctl" aria-label="{LABEL[lang]}: {LANGS[lang][1]}">'
            f'{LANGS[lang][0]}</summary><div class="lang-menu">{"".join(items)}</div></details><!--/lang-->')


def alternates(p):
    out = [f'<link rel="alternate" hreflang="{c}" href="{page_url(c, p)}">' for c in LANGS]
    out.append(f'<link rel="alternate" hreflang="x-default" href="{page_url("en", p)}">')
    return '<!--alt-->' + ''.join(out) + '<!--/alt-->'


def common(html, lang, p):
    """Selector + hreflang alternates, applied to every language version."""
    html = re.sub(r'<!--lang-->.*?<!--/lang-->', selector(lang, p), html, flags=re.S)
    alt = alternates(p).replace('<!--/alt-->', f'<link rel="canonical" href="{page_url(lang, p)}"><!--/alt-->')
    html = re.sub(r'<!--alt-->.*?<!--/alt-->', alt, html, flags=re.S)
    return html


def keep_ws(orig, new):
    lead = orig[:len(orig) - len(orig.lstrip())]
    trail = orig[len(orig.rstrip()):]
    return lead + new + trail


def translate(html, d, missing):
    out, skip = [], None
    for t in tokens(html):
        if t.startswith('<'):
            m = re.match(r'<(/?)(\w+)', t)
            if m:
                tag = m.group(2).lower()
                if not m.group(1) and tag in ('script', 'style', 'svg') and not t.endswith('/>'):
                    skip = tag
                elif m.group(1) and tag == skip:
                    skip = None
            if not skip and not t.startswith('<!'):
                def rep(mm):
                    a, v = mm.group(1), mm.group(2)
                    if a == 'content' and not re.search(r'name="description"|property="og:(title|description)"', t):
                        return mm.group(0)
                    k = ' '.join(v.split())
                    return f' {a}="{d[k]}"' if k in d else mm.group(0)
                t = re.sub(r'\s(%s)="([^"]*)"' % '|'.join(ATTRS), rep, t)
            out.append(t)
        else:
            k = ' '.join(t.split())
            if not skip and k in d:
                t = keep_ws(t, d[k])
            elif not skip and k and re.search('[A-Za-z]{2}', k):
                missing.add(k)
            out.append(t)
    return ''.join(out)


def localise(html, lang, p):
    html = re.sub(r'<html lang="en"', f'<html lang="{lang}"', html, count=1)
    html = re.sub(r'((?:href|src)=")(?=(?:assets|css|js|cv)/)', r'\1../', html)
    html = html.replace(f'<meta property="og:url" content="{page_url("en", p)}">',
                        f'<meta property="og:url" content="{page_url(lang, p)}">')
    html = html.replace('<meta property="og:locale" content="en_GB">',
                        f'<meta property="og:locale" content="{LOCALE[lang]}">')
    return html


def main():
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    os.chdir(root)
    for lang in ('ca', 'es'):
        d = json.load(open(f'tools/i18n_{lang}.json', encoding='utf-8'))
        os.makedirs(lang, exist_ok=True)
        missing = set()
        for p in PAGES:
            src = open(page_file(p), encoding='utf-8').read()
            html = localise(translate(src, d, missing), lang, p)
            html = common(html, lang, p)
            open(f'{lang}/{page_file(p)}', 'w', encoding='utf-8').write(html)
        if missing:
            print(lang, 'kept in English:', sorted(missing))
    for p in PAGES:  # refresh selector + alternates in the English sources
        f = page_file(p)
        html = open(f, encoding='utf-8').read()
        open(f, 'w', encoding='utf-8').write(common(html, 'en', p))
    print('built ca/ and es/')


if __name__ == '__main__':
    main()
