{
  // boot intro: once per session, skippable, off for reduced motion
  const boot = document.getElementById('boot');
  const body = document.body;
  let seen = false;
  try { seen = sessionStorage.getItem('pb-booted') === '1'; } catch (e) {}
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finish = () => {
    if (!boot || boot.classList.contains('done')) return;
    boot.classList.add('done');
    body.classList.add('booted');
    try { sessionStorage.setItem('pb-booted', '1'); } catch (e) {}
  };
  if (!boot || seen || reduce) {
    if (boot) boot.remove();
    body.classList.add('booted');
  } else {
    setTimeout(finish, 1400);
    boot.addEventListener('click', finish);
    window.addEventListener('keydown', finish, { once: true });
    window.addEventListener('wheel', finish, { once: true, passive: true });
    window.addEventListener('touchstart', finish, { once: true, passive: true });
  }
}
{
  // full-screen projects: animate content when a project fills the screen
  const fps = [...document.querySelectorAll('.fp')];
  if ('IntersectionObserver' in window) {
    const fpObserver = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) e.target.classList.add('in');
    }), { threshold: 0.35 });
    fps.forEach(f => fpObserver.observe(f));
  } else {
    fps.forEach(f => f.classList.add('in'));
  }
}
{
  // place the Cupra note next to the car's central screen, whatever the viewport
  const sec = document.querySelector('.fp-cupra');
  const img = sec && sec.querySelector('.bg-photo');
  const note = sec && sec.querySelector('.n-cupra');
  // right edge and vertical middle of the central screen, as a fraction of the photo
  const SX = 0.565, SY = 0.37;
  const place = () => {
    if (!sec || !img || !note || !img.naturalWidth) return;
    const W = sec.clientWidth, H = sec.clientHeight;
    const s = Math.max(W / img.naturalWidth, H / img.naturalHeight);
    const dw = img.naturalWidth * s, dh = img.naturalHeight * s;
    const x = (W - dw) / 2 + SX * dw, y = (H - dh) / 2 + SY * dh;
    note.style.left = Math.round(x + 6) + 'px';
    note.style.top = Math.round(y - note.offsetHeight / 2 + 10) + 'px';
  };
  if (img) { if (img.complete) place(); else img.addEventListener('load', place); }
  window.addEventListener('resize', place);
}
