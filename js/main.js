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
