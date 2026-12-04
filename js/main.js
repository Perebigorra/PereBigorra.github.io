const L = (() => {
  const t = {
    en: { img: 'Enlarged image', close: 'Close' },
    ca: { img: 'Imatge ampliada', close: 'Tanca' },
    es: { img: 'Imagen ampliada', close: 'Cerrar' }
  };
  return t[document.documentElement.lang] || t.en;
})();
{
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
        // tall screens (full pages): show them wide and let the overlay scroll
        const tall = img.naturalHeight / img.naturalWidth > 1.25;
        lb.classList.toggle('lb-tall', tall);
        lb.scrollTop = 0;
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
      lb.addEventListener('click', e => { if (e.target === cap) return; if (e.target === big && lb.classList.contains('lb-tall')) return; close(); });
      document.addEventListener('keydown', e => { if (e.key === 'Escape' && lb.classList.contains('open')) close(); });
    }
  }
}
{
  // close the language menu when clicking elsewhere
  document.addEventListener('click', e => {
    document.querySelectorAll('details.lang[open]').forEach(d => { if (!d.contains(e.target)) d.removeAttribute('open'); });
  });
}

{
  // nav: a pill follows the section being viewed (name on the hero, Work on projects, Contact at the end)
  const nav = document.querySelector('.nav-in');
  const pill = nav && nav.querySelector('.nav-pill');
  if (nav && pill) {
    const links = [...nav.querySelectorAll('a.brand, a.l')];
    const byHash = h => links.find(a => (a.getAttribute('href') || '').endsWith(h));
    const brand = nav.querySelector('a.brand'), work = byHash('#work'), contact = byHash('#contact');
    const isHome = !!document.getElementById('work');
    let current = null;
    const move = el => {
      if (!el) return;
      if (el !== current) {
        links.forEach(a => { a.classList.toggle('on', a === el); a.toggleAttribute('aria-current', a === el && isHome); });
        current = el;
      }
      pill.style.width = el.offsetWidth + 'px';
      pill.style.transform = 'translateX(' + el.offsetLeft + 'px)';
      pill.classList.add('ready');
    };
    const pick = () => {
      if (!isHome) return work;
      const mid = innerHeight * 0.45;
      const c = document.getElementById('contact');
      if (c && c.getBoundingClientRect().top < innerHeight * 0.85) return contact;
      if (document.getElementById('work').getBoundingClientRect().top < mid) return work;
      return brand;
    };
    let ticking = false;
    const update = () => { ticking = false; move(pick()); };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    addEventListener('resize', update);
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(update);
    update();
  }
}
