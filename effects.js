(() => {
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const motionAllowed = () => !preference.matches && !document.documentElement.classList.contains('motion-paused');
  document.querySelectorAll('[data-client-film]').forEach(film => {
    const frames = film.querySelectorAll('.film-frame');
    if (frames.length < 3) return;
    frames.forEach((frame, index) => {
      frame.style.setProperty('--angle', (360 * index / frames.length) + 'deg');
    });
    function sizeRing() {
      const width = Math.max(160, film.clientWidth * .34);
      const radius = width / (2 * Math.tan(Math.PI / frames.length));
      film.style.setProperty('--frame-width', width + 'px');
      film.style.setProperty('--radius', radius + 'px');
      film.classList.add('film-ring');
    }
    sizeRing();
    new ResizeObserver(sizeRing).observe(film);
  });

  const glow = document.createElement('div');
  glow.className = 'pointer-spotlight';
  glow.setAttribute('aria-hidden', 'true');
  document.body.append(glow);
  let pending = 0, x = 0, y = 0;
  function hideGlow() {
    cancelAnimationFrame(pending);
    pending = 0;
    glow.classList.remove('active');
  }
  window.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || !motionAllowed()) {
      hideGlow();
      return;
    }
    x = event.clientX;
    y = event.clientY;
    if (!glow.classList.contains('active')) {
      paintGlow();
    } else if (!pending) {
      pending = requestAnimationFrame(paintGlow);
    }
  }, { passive: true });
  function paintGlow() {
    pending = 0;
    glow.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) translate(-50%,-50%)';
    glow.classList.add('active');
  }
  document.documentElement.addEventListener('pointerleave', hideGlow);
  window.addEventListener('blur', hideGlow);
})();
