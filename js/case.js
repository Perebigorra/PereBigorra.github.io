{
  // part headers show the number only
  document.querySelectorAll('.part span').forEach(s => { s.textContent = s.textContent.replace(/[^0-9]/g, '').padStart(2, '0'); });

  // reading progress bar
  const bar = document.querySelector('.progress');
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.setProperty('--p', max > 0 ? Math.min(1, scrollY / max) : 0);
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // subtle staggered reveal
  const sel = '.stats .stat, .tldr > div, .first-video, .part, .intro, .rows li, .flow li, .facts3 > div, .gen-row, .grid figure, .feature figure, .inits .ini, .hmw, .methods .method, .artefact, .polaroids, .insights .insight, .big-find, .personas .persona, .vp, .dec, .bars, .score .row, .cf, .swot > div, .learn li, .next, .chapter > img.shot';
  const els = [...document.querySelectorAll(sel)];
  els.forEach(el => {
    el.classList.add('rv');
    const sib = [...el.parentElement.children].filter(c => c.matches(sel));
    const i = sib.indexOf(el);
    if (i > 0) el.style.setProperty('--rd', Math.min(i, 6) * 0.07 + 's');
  });
  if ('IntersectionObserver' in window) {
    const rvObserver = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); rvObserver.unobserve(e.target); }
    }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    els.forEach(el => rvObserver.observe(el));
  } else els.forEach(el => el.classList.add('in'));

  // numbers count up the first time they appear
  const nums = [...document.querySelectorAll('.stat b')];
  const run = el => {
    const txt = el.textContent;
    const m = txt.match(/^([^0-9]*)([0-9][0-9,.]*)(.*)$/);
    if (!m) return;
    const pre = m[1], raw = m[2], post = m[3];
    const dec = (raw.split('.')[1] || '').length;
    const target = parseFloat(raw.replace(/,/g, ''));
    if (!isFinite(target)) return;
    const t0 = performance.now(), dur = 1100;
    const fmt = v => pre + (dec ? v.toFixed(dec) : Math.round(v).toLocaleString('en-US')) + post;
    const step = t => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt(target * e);
      if (k < 1) requestAnimationFrame(step); else el.textContent = txt;
    };
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const numObserver = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { run(e.target); numObserver.unobserve(e.target); }
    }), { threshold: 0.6 });
    nums.forEach(n => numObserver.observe(n));
  }
}
