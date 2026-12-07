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
    let points = [], width = 0, height = 0, frame = 0, visible = true;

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

    function draw() {
      frame = 0;
      const animate = motionAllowed();
      stage.classList.toggle('particles-ready', animate);
      if (!animate) {
        for (const point of points) point.amount = 0;
        pointer.active = false;
        return;
      }
      const size = Math.min(width, height) * .82;
      const radius = Math.min(110, width * .25);
      const light = document.documentElement.dataset.theme === 'light';
      let settling = false;
      context.clearRect(0, 0, width, height);
      for (const point of points) {
        const bx = width / 2 + point.x * size;
        const by = height / 2 + point.y * size;
        const dx = bx - pointer.x;
        const dy = by - pointer.y;
        const distance = Math.hypot(dx, dy);
        const near = pointer.active ? Math.max(0, 1 - distance / radius) ** 1.6 : 0;
        point.amount += (near - point.amount) * .13;
        if (Math.abs(near - point.amount) > .001) settling = true;
        else point.amount = near;
        const depth = point.vz * point.amount;
        const scale = 1.6 / (1.6 - depth);
        const x = width / 2 + (point.x + point.vx * point.amount) * size * scale;
        const y = height / 2 + (point.y + point.vy * point.amount) * size * scale;
        context.globalAlpha = Math.max(.25, .94 - point.amount * .38 + depth * .18);
        context.fillStyle = light ? point.ink : point.color;
        context.beginPath();
        context.arc(x, y, Math.max(.37, size / 460) * scale, 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;
      if (settling) request();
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
            vx: (Math.random() - .5) * .5,
            vy: (Math.random() - .5) * .52,
            vz: (Math.random() - .54) * 1.4,
            amount: 0,
            ink: 'rgb('+Math.round(gray*.38)+' '+Math.round(gray*.38)+' '+Math.round(gray*.38)+')',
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
      function trackPointer(event) {
        const bounds = stage.getBoundingClientRect();
        pointer.x = event.clientX - bounds.left;
        pointer.y = event.clientY - bounds.top;
        pointer.active = true;
        request();
      }
      stage.addEventListener('pointerdown', trackPointer);
      stage.addEventListener('pointermove', trackPointer);
      const clear = () => { pointer.active = false; request(); };
      for (const event of ['pointerleave', 'pointerup', 'pointercancel']) stage.addEventListener(event, clear);
      preference.addEventListener('change', request);
      new MutationObserver(request).observe(document.documentElement, { attributes:true, attributeFilter:['class','data-theme'] });
      resize();
    }

    if (context && source) {
      const start = () => { try { initialize(); } catch { /* Keep the static mascot when pixel sampling is unavailable. */ } };
      if (image.complete && image.naturalWidth) start();
      else image.addEventListener('load', start, { once:true });
    }
  }

})();
