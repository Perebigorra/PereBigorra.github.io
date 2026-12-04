# Pere Bigorra · Portfolio

Personal portfolio. Plain HTML, CSS and JavaScript, published with GitHub Pages at https://perebigorra.github.io

Status: draft (pages carry `noindex` until launch).

## Idiomas (EN / CA / ES)
- El inglés es la fuente: edita solo `index.html`, `cupra.html`, etc.
- Traducciones en `tools/i18n_ca.json` y `tools/i18n_es.json` (clave = texto en inglés).
- Regenera `/ca/` y `/es/` con `python3 tools/i18n_build.py`. El script lista los textos que quedan sin traducir.

## Mantenimiento
- Imágenes en WebP de alta calidad (q92–95), sin reducir resolución por debajo del original salvo >2560 px. Prioridad: que se vean bien. `assets/og/*.jpg` siguen en JPG para redes sociales.
- `python3 tools/css_prune.py css/*.css` elimina reglas CSS de clases que ya no aparecen en el HTML/JS.
- `python3 tools/css_merge.py css/*.css` elimina declaraciones repetidas que una regla posterior con el mismo selector ya sobrescribe (no cambia el resultado visual).
- SEO: `robots.txt`, `sitemap.xml`, `canonical` + `hreflang` por idioma (los genera `i18n_build.py`) y datos estructurados `Person` en la portada.
