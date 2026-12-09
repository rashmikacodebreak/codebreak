(() => {
  const reel = document.querySelector('.cinema-strip');
  if (!reel) return;
  const canvas = reel.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const logos = Array.from(reel.querySelectorAll('img'), img => ({
    img, background: img.parentElement.classList.contains('blackbean')
      ? '#271812' : getComputedStyle(img.parentElement).backgroundColor
  }));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let width, height, pitch, bend, depth, phase = 0, last = 0, raf = 0, visible = false;
  // A parabola runs through both edges and every frame boundary.
  const y = x => 5 + bend * (1 - (2 * x / width - 1) ** 2);
  const slope = x => 4 * bend / width * (1 - 2 * x / width);
  function band(a, b, top, bottom) {
    const mid = (a + b) / 2;
    const control = y(a) + slope(a) * (mid - a);
    ctx.beginPath();
    ctx.moveTo(a, y(a) + top);
    ctx.quadraticCurveTo(mid, control + top, b, y(b) + top);
    ctx.lineTo(b, y(b) + bottom);
    ctx.quadraticCurveTo(mid, control + bottom, a, y(a) + bottom);
    ctx.closePath();
  }
  function draw() {
    ctx.clearRect(0, 0, width, height);
    band(0, width, 0, depth);
    ctx.fillStyle = '#151515';
    ctx.fill();
    ctx.strokeStyle = '#737373';
    ctx.lineWidth = 1;
    ctx.stroke();
    const rail = depth * .137;
    const step = pitch / 12;
    const first = Math.floor(phase);
    for (let j = first; j < phase + width / pitch; j++) {
      const x = (j - phase) * pitch;
      const center = x + pitch / 2;
      const index = j % logos.length;
      const { img, background } = logos[index];
      ctx.save();
      band(x + 4, x + pitch - 4, rail, depth - rail);
      ctx.fillStyle = background;
      ctx.fill();
      ctx.clip();
      ctx.translate(center, y(center) + depth / 2 - bend * (pitch / width) ** 2 / 2);
      ctx.rotate(Math.atan(slope(center)));
      if (img.naturalWidth) {
        const scale = Math.min(pitch * .78 / img.naturalWidth, depth * .57 / img.naturalHeight);
        const w = img.naturalWidth * scale, h = img.naturalHeight * scale;
        ctx.drawImage(img, -w / 2, -h / 2, w, h);
      }
      ctx.restore();
      for (let k = 0; k < 12; k++) {
        const pos = x + (k + .5) * step;
        ctx.save();
        ctx.translate(pos, y(pos));
        ctx.rotate(Math.atan(slope(pos)));
        ctx.fillStyle = '#e2e1db';
        for (const row of [rail * .49, depth - rail * .49]) {
          if (k === 0 && row > depth / 2) continue;
          ctx.beginPath();
          ctx.roundRect(-step * .25, row - rail * .22, step * .5, rail * .44, 1.6);
          ctx.fill();
        }
        ctx.restore();
      }
      ctx.save();
      ctx.translate(x + step / 2, y(x + step / 2) + depth - rail * .34);
      ctx.rotate(Math.atan(slope(x + step / 2)));
      ctx.font = 'bold ' + Math.max(5, rail * .27) + 'px monospace';
      ctx.fillStyle = '#deb77c';
      ctx.textAlign = 'center';
      ctx.fillText(String(index + 1).padStart(2, '0'), 0, 0);
      ctx.restore();
    }
  }
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    bend = Math.min(width * .055, height * .34);
    depth = height - bend - 10;
    pitch = width / Math.max(2, Math.round(width / (depth * 1.86)));
    draw();
  }
  function tick(time) {
    if (last) phase = (phase + Math.min(time - last, 60) / 3800) % logos.length;
    last = time;
    draw();
    raf = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(raf);
    last = 0;
    if (visible && !document.hidden && !reduced.matches &&
        !document.documentElement.classList.contains('motion-paused')) raf = requestAnimationFrame(tick);
  }
  if (!ctx.roundRect) return;
  reel.classList.add('ready');
  resize();
  logos.forEach(({ img }) => img.addEventListener('load', draw));
  new ResizeObserver(resize).observe(reel);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(reel);
  new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  reduced.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
})();