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
    const shades = Array.from({ length: 256 }, (_, value) => `rgb(${value} ${value} ${value})`);
    let resolution = 0;
    let points = [], width = 0, height = 0, frame = 0, visible = true;

    function resize() {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      pointer.active = false;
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
      if (!animate) {
        stage.classList.remove('particles-ready');
        for (const point of points) point.amount = 0;
        pointer.active = false;
        return;
      }
      const size = Math.min(stage.clientWidth, stage.clientHeight) * .72;
      const radius = size * .36;
      const cell = size / resolution;
      const light = document.documentElement.dataset.theme === 'light';
      if (!pointer.active && !stage.classList.contains('particles-ready')) return;
      let settling = false;
      context.clearRect(0, 0, width, height);
      for (const point of points) {
        const bx = width / 2 + point.x * size;
        const by = height / 2 + point.y * size;
        const dx = bx - pointer.x;
        const dy = by - pointer.y;
        const distance = Math.hypot(dx, dy);
        const near = pointer.active ? Math.max(0, 1 - distance / radius) ** 1.1 : 0;
        point.amount += (near - point.amount) * .13;
        if (Math.abs(near - point.amount) > .001) settling = true;
        else point.amount = near;
        const depth = point.vz * point.amount;
        const scale = 1.6 / (1.6 - depth);
        const x = width / 2 + (point.x + point.vx * point.amount) * size * scale;
        const y = height / 2 + (point.y + point.vy * point.amount) * size * scale;
        const gray = light ? point.gray : Math.round(point.gray + (235 - point.gray) * point.amount * .58);
        context.globalAlpha = point.opacity * (1 - point.amount * .34);
        context.fillStyle = shades[gray];
        const grain = cell * (1.12 - point.amount * .55) * scale;
        context.fillRect(x - grain / 2, y - grain / 2, grain, grain);
      }
      context.globalAlpha = 1;
      stage.classList.toggle('particles-ready', settling || pointer.active);
      if (settling) request();
    }

    function initialize() {
      resolution = stage.clientWidth < 480 ? 205 : 260;
      sample.width = sample.height = resolution;
      const fit = resolution / Math.max(image.naturalWidth, image.naturalHeight);
      const imageWidth = image.naturalWidth * fit;
      const imageHeight = image.naturalHeight * fit;
      source.drawImage(image, (resolution - imageWidth) / 2, (resolution - imageHeight) / 2, imageWidth, imageHeight);
      const pixels = source.getImageData(0, 0, resolution, resolution).data;
      for (let y = 0; y < resolution; y++) {
        for (let x = 0; x < resolution; x++) {
          const i = (y * resolution + x) * 4;
          if (pixels[i + 3] < 38) continue;
          const px = (x + .5) / resolution - .5;
          const py = (y + .5) / resolution - .5;
          const angle = Math.random() * Math.PI * 2;
          const spread = .18 + Math.random() * .29;
          points.push({
            x: px,
            y: py,
            vx: Math.cos(angle) * spread + px * .22,
            vy: Math.sin(angle) * spread + py * .22,
            vz: (Math.random() - .5) * .85,
            amount: 0,
            opacity: pixels[i + 3] / 255,
            gray: pixels[i]
          });
        }
      }
      if (!points.length) return;
      new ResizeObserver(resize).observe(stage);
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) request();
        else pointer.active = false;
      }).observe(stage);
      function trackPointer(event) {
        const bounds = canvas.getBoundingClientRect();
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
