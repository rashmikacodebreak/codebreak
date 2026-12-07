(() => {
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const motionAllowed = () => !preference.matches && !document.documentElement.classList.contains('motion-paused');
  const stage = document.querySelector('.raven-stage');
  if (stage) {
    const canvas = stage.querySelector('canvas');
    const image = stage.querySelector('img');
    const context = canvas.getContext('2d');
    const sample = document.createElement('canvas');
    const source = sample.getContext('2d', { willReadFrequently: true });
    const pointer = { x: 0, y: 0, active: false };
    const control = stage.querySelector('button');
    let points = [], width = 0, height = 0, scatter = 0, frame = 0, visible = true, until = 0;
    let yaw = 0, pitch = 0;

    function resize() {
      width = stage.clientWidth;
      height = stage.clientHeight;
      const ratio = Math.min(devicePixelRatio || 1, 2);
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      request();
    }

    function request() {
      if (!frame && visible) frame = requestAnimationFrame(draw);
    }

    function draw(time) {
      frame = 0;
      const animate = motionAllowed();
      stage.classList.toggle('particles-ready', animate);
      if (!animate) {
        scatter = 0;
        yaw = pitch = 0;
        for (const point of points) point.amount = 0;
        pointer.active = false;
        until = 0;
        return;
      }
      scatter += ((time < until ? 1 : 0) - scatter) * .055;
      const size = Math.min(width, height) * .82;
      const radius = Math.min(110, width * .25);
      const targetYaw = pointer.active ? (pointer.x / width - .5) * .85 : 0;
      const targetPitch = pointer.active ? (.5 - pointer.y / height) * .65 : 0;
      yaw += (targetYaw + scatter * .75 - yaw) * .09;
      pitch += (targetPitch + scatter * .32 - pitch) * .09;
      const cosY = Math.cos(yaw), sinY = Math.sin(yaw);
      const cosP = Math.cos(pitch), sinP = Math.sin(pitch);
      context.clearRect(0, 0, width, height);
      for (const point of points) {
        const bx = width / 2 + point.x * size;
        const by = height / 2 + point.y * size;
        const dx = bx - pointer.x;
        const dy = by - pointer.y;
        const distance = Math.hypot(dx, dy);
        const near = pointer.active ? Math.max(0, 1 - distance / radius) ** 1.6 : 0;
        const target = Math.max(near, scatter);
        point.amount += (target - point.amount) * .13;
        const angle = Math.atan2(dy, dx);
        const localX = point.x + Math.cos(angle) * near * .14 + point.vx * point.amount;
        const localY = point.y + Math.sin(angle) * near * .14 + point.vy * point.amount;
        const localZ = point.thickness + point.vz * point.amount;
        const rotatedX = localX * cosY + localZ * sinY;
        const yawDepth = localZ * cosY - localX * sinY;
        const rotatedY = localY * cosP - yawDepth * sinP;
        const depth = localY * sinP + yawDepth * cosP;
        const scale = 1.6 / Math.max(.65, 1.6 - depth);
        const x = width / 2 + rotatedX * size * scale;
        const y = height / 2 + rotatedY * size * scale;
        context.globalAlpha = Math.min(1, .84 + depth * .55);
        context.fillStyle = point.color;
        context.beginPath();
        context.arc(x, y, Math.max(.37, size / 460) * scale, 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;
      if (pointer.active || time < until || scatter > .003 || Math.abs(yaw) + Math.abs(pitch) > .003 || points.some(point => point.amount > .003)) request();
    }

    function initialize() {
      const resolution = stage.clientWidth < 480 ? 150 : 182;
      sample.width = sample.height = resolution;
      source.drawImage(image, 0, 0, resolution, resolution);
      const pixels = source.getImageData(0, 0, resolution, resolution).data;
      for (let y = 0; y < resolution; y++) {
        for (let x = 0; x < resolution; x++) {
          const i = (y * resolution + x) * 4;
          if (pixels[i + 3] < 100) continue;
          const gray = Math.round(78 + pixels[i] * .69);
          points.push({
            x: x / resolution - .5,
            y: y / resolution - .5,
            thickness: (Math.random() - .5) * .06,
            vx: (Math.random() - .5) * .5,
            vy: (Math.random() - .5) * .52,
            vz: (Math.random() - .54) * 1.4,
            amount: 0,
            color: 'rgb('+gray+' '+gray+' '+gray+')'
          });
        }
      }
      if (!points.length) return;
      new ResizeObserver(resize).observe(stage);
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) request();
      }).observe(stage);
      stage.addEventListener('pointermove', event => {
        const bounds = stage.getBoundingClientRect();
        pointer.x = event.clientX - bounds.left;
        pointer.y = event.clientY - bounds.top;
        pointer.active = true;
        request();
      });
      const clear = () => { pointer.active = false; request(); };
      for (const event of ['pointerleave', 'pointerup', 'pointercancel']) stage.addEventListener(event, clear);
      control.addEventListener('click', () => { until = performance.now() + 800; request(); });
      preference.addEventListener('change', request);
      new MutationObserver(request).observe(document.documentElement, { attributes:true, attributeFilter:['class'] });
      resize();
      control.hidden = false;
    }

    if (context && source) {
      const start = () => { try { initialize(); } catch { /* Keep the static mascot when pixel sampling is unavailable. */ } };
      if (image.complete && image.naturalWidth) start();
      else image.addEventListener('load', start, { once:true });
    }
  }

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

  const finePointer = matchMedia('(any-hover: hover) and (any-pointer: fine)');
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
    if (event.pointerType !== 'mouse' || !finePointer.matches || !motionAllowed()) {
      hideGlow();
      return;
    }
    x = event.clientX;
    y = event.clientY;
    if (!pending) pending = requestAnimationFrame(() => {
      pending = 0;
      glow.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) translate(-50%,-50%)';
      glow.classList.add('active');
    });
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', hideGlow);
  window.addEventListener('blur', hideGlow);
})();
