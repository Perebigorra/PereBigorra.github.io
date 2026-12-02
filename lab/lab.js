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
