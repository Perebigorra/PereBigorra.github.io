const L = (() => {
  const t = {
    en: { light: 'Switch to light mode', dark: 'Switch to dark mode', img: 'Enlarged image', close: 'Close' },
    ca: { light: 'Canvia al mode clar', dark: 'Canvia al mode fosc', img: 'Imatge ampliada', close: 'Tanca' },
    es: { light: 'Cambiar a modo claro', dark: 'Cambiar a modo oscuro', img: 'Imagen ampliada', close: 'Cerrar' }
  };
  return t[document.documentElement.lang] || t.en;
})();
{
  // live Barcelona clock in the hero display
  const fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Madrid' });
  const clocks = [document.getElementById('clock'), document.getElementById('clock-small'), document.getElementById('mini-clock')].filter(Boolean);
  const tick = () => { const t = fmt.format(new Date()); clocks.forEach(c => { c.textContent = t; }); };
  if (clocks.length) { tick(); setInterval(tick, 15000); }

  // year in footer
  const y = document.getElementById('year');
  if (y) y.textContent = String(new Date().getFullYear());

  // nav border once the page scrolls
  const nav = document.querySelector('.nav');
  const onScroll = () => { if (nav) nav.classList.toggle('scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // case pages: highlight the current chapter in the side index
  const links = [...document.querySelectorAll('.toc a')];
  if (links.length && 'IntersectionObserver' in window) {
    const byId = new Map(links.map(a => [a.getAttribute('href').slice(1), a]));
    const tocObserver = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          links.forEach(a => a.classList.remove('on'));
          const a = byId.get(e.target.id);
          if (a) a.classList.add('on');
        }
      });
    }, { rootMargin: '-35% 0px -60% 0px' });
    byId.forEach((_, id) => { const s = document.getElementById(id); if (s) tocObserver.observe(s); });
  }
}
{
  // load YouTube only when the visitor presses play
  document.querySelectorAll('.yt').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0';
      f.title = btn.getAttribute('aria-label') || 'Video';
      f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      f.allowFullscreen = true;
      btn.replaceChildren(f);
      btn.style.cursor = 'default';
    }, { once: true });
  });
}
{
  // projects: reveal on enter, and swap the sticky text to match the image in view
  const panels = [...document.querySelectorAll('.sc-proj')];
  const items = [...document.querySelectorAll('.sc-item')];
  const reveals = [...document.querySelectorAll('.reveal')];
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); revealObserver.unobserve(e.target); }
    }), { threshold: 0.15 });
    reveals.forEach(r => revealObserver.observe(r));
    let cur = 0;
    if (panels[0]) panels[0].classList.add('active');
    const setActive = i => {
      if (i === cur || !items[i]) return;
      const fwd = i > cur;
      items[cur].classList.remove('on');
      items[cur].classList.toggle('up', fwd);
      items[i].classList.remove('up');
      if (!fwd) { items[i].classList.add('up'); void items[i].offsetWidth; items[i].classList.remove('up'); }
      items[i].classList.add('on');
      panels.forEach((p, k) => p.classList.toggle('active', k === i));
      cur = i;
    };
    const stageObserver = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) setActive(Number(e.target.dataset.i));
    }), { rootMargin: '-45% 0px -45% 0px' });
    panels.forEach(p => stageObserver.observe(p));
  } else {
    reveals.forEach(r => r.classList.add('in'));
  }
}

{
  // orange spotlight inside the headline letters, following the pointer
  const h = document.querySelector('.spot');
  if (h && window.matchMedia('(hover: hover)').matches) {
    const words = [...h.querySelectorAll('.w')];
    let raf = 0, px = 0, py = 0;
    const paint = () => {
      raf = 0;
      words.forEach(w => {
        const r = w.getBoundingClientRect();
        w.style.setProperty('--x', (px - r.left) + 'px');
        w.style.setProperty('--y', (py - r.top) + 'px');
      });
    };
    h.addEventListener('pointermove', e => {
      px = e.clientX; py = e.clientY;
      h.classList.add('lit');
      if (!raf) raf = requestAnimationFrame(paint);
    });
    h.addEventListener('pointerleave', () => h.classList.remove('lit'));
  }
}
{
  // case pages: click an image to see it large, Esc or click to close
  if (document.body.classList.contains('case')) {
    const imgs = [...document.querySelectorAll('img.shot, .hero-img, .polaroids img, .tall img')];
    if (imgs.length) {
      const lb = document.createElement('div');
      lb.className = 'lb';
      lb.setAttribute('role', 'dialog');
      lb.setAttribute('aria-modal', 'true');
      lb.setAttribute('aria-label', L.img);
      lb.innerHTML = '<button type="button" aria-label="' + L.close + '">×</button><img alt=""><p class="lb-cap"></p>';
      document.body.appendChild(lb);
      const big = lb.querySelector('img'), cap = lb.querySelector('.lb-cap'), btn = lb.querySelector('button');
      let last = null;
      const close = () => { lb.classList.remove('open'); document.body.style.overflow = ''; if (last) last.focus(); };
      const open = img => {
        last = img;
        big.src = img.currentSrc || img.src;
        big.alt = img.alt || '';
        cap.textContent = img.alt || '';
        lb.classList.add('open');
        document.body.style.overflow = 'hidden';
        btn.focus();
      };
      imgs.forEach(img => {
        img.tabIndex = 0;
        img.addEventListener('click', () => open(img));
        img.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(img); } });
      });
      lb.addEventListener('click', e => { if (e.target !== cap) close(); });
      document.addEventListener('keydown', e => { if (e.key === 'Escape' && lb.classList.contains('open')) close(); });
    }
  }
}
{
  // dark / light theme toggle (dark by default)
  const root = document.documentElement;
  const btn = document.querySelector('.theme-toggle');
  const label = () => { if (btn) btn.setAttribute('aria-label', root.getAttribute('data-theme') === 'dark' ? L.light : L.dark); };
  label();
  if (btn) btn.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('pb-theme', next); } catch (e) {}
    label();
  });
  // close the language menu when clicking elsewhere
  document.addEventListener('click', e => {
    document.querySelectorAll('details.lang[open]').forEach(d => { if (!d.contains(e.target)) d.removeAttribute('open'); });
  });
}
