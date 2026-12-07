// Each point has two positions on the same raven: wings folded and wings lifted.
function ravenParticles() {
  const points = [];
  const turn = Math.PI * 2;
  const add = (a, b, light) => points.push(...a, ...b, light);
  function ellipsoid(center, radii, count, tilt, tone) {
    for (let i = 0; i < count; i++) {
      const y = 1 - 2 * (i + .5) / count;
      const ring = Math.sqrt(1 - y * y);
      const angle = i * 2.39996323;
      const nx = ring * Math.cos(angle), nz = ring * Math.sin(angle);
      const x = nx * radii[0], h = y * radii[1];
      const p = [center[0] + x * Math.cos(tilt) - h * Math.sin(tilt),
        center[1] + x * Math.sin(tilt) + h * Math.cos(tilt), center[2] + nz * radii[2]];
      add(p, p, tone + .26 * y + .12 * nz);
    }
  }
  ellipsoid([-.04, -.04, 0], [.73,.38,.32], 1700, .48, .50);
  ellipsoid([.39,.37,0], [.32,.44,.29], 740, -.20, .54);
  ellipsoid([.52,.67,0], [.33,.29,.27], 860, .08, .62);
  for (const side of [-1,1]) {
    ellipsoid([.68,.72,side*.224], [.048,.046,.032], 52, 0, .18);
    ellipsoid([.698,.736,side*.25], [.014,.013,.009], 14, 0, .99);
  }
  // A tapered, slightly hooked bill with a distinct lower mandible.
  for (let i = 0; i < 40; i++) {
    const t = i / 39, r = Math.pow(1-t,.76);
    for (let j = 0; j < 24; j++) {
      const a = turn*j/24, y = Math.sin(a);
      const p = [.72 + .52*t, .64 - .095*t*t + y*r*(y>0?.125:.065), Math.cos(a)*.155*r];
      add(p,p,.57+.23*y);
    }
  }
  // Feather vanes narrow to a tip around a curved central shaft.
  function feather(fold, lift, width, tone) {
    const sample = (curve,t,v) => {
      const [base,mid,tip] = curve, u = 1-t;
      return base.map((n,k) => u*u*n + 2*u*t*mid[k] + t*t*tip[k] + v*width[k]);
    };
    for(let row=0;row<28;row++) {
      const t=row/27, vane=Math.pow(Math.sin(Math.PI*t),.68);
      for(let col=-3;col<=3;col++) {
        const v=col/3*vane;
        add(sample(fold,t,v),sample(lift,t,v),tone+(col===0?.19:.045*Math.cos(row*.9+col)));
      }
    }
  }
  for (const side of [-1,1]) {
    for (let i=0;i<13;i++) {
      const t=i/12;
      const root=[.22-.50*t,.22-.18*t,side*.24];
      const fold=[root,[-.20-.32*t,.17-.31*t,side*(.49-.06*t)],
        [-.87+.24*t,-.34-.28*t,side*(.28-.12*t)]];
      const lift=[root,[.12-.50*t,.56-.26*t,side*(1.05-.12*t)],
        [.16-1.00*t,.83-.71*t,side*(1.84-.72*t)]];
      feather(fold,lift,[.082,.065,side*.025],.52+.12*(1-t));
    }
  }
  for(let i=-4;i<=4;i++) {
    const v=i/4;
    const tail=[[-.45,-.22,v*.13],[-.87,-.44,v*.21],[-1.39+.20*Math.abs(v),-.67,v*.26]];
    feather(tail,tail,[0,.024,.055],.44+.07*Math.abs(v));
  }
  return new Float32Array(points);
}

(() => {
  const stage = document.querySelector('.raven-stage');
  if (!stage) return;
  const canvas = stage.querySelector('canvas');
  const gl = canvas.getContext('webgl', {alpha:true, antialias:true, depth:true});
  if (!gl) return;
  const vertex = `
    attribute vec3 folded, lifted;
    attribute float shade;
    uniform float morph, yaw, pitch, aspect, pixelScale, lightTheme;
    varying float tone;
    void main() {
      vec3 p = mix(folded,lifted,morph);
      float x = cos(yaw)*p.x + sin(yaw)*p.z;
      float z = -sin(yaw)*p.x + cos(yaw)*p.z;
      float y = cos(pitch)*p.y - sin(pitch)*z;
      z = sin(pitch)*p.y + cos(pitch)*z;
      float distance = 5.2-z;
      gl_Position = vec4(x*3.35/aspect, (y-.04)*3.35, distance-2.0, distance);
      gl_PointSize = clamp(pixelScale*5.2/distance,1.0,8.0);
      float value = clamp(shade+.095*z,.18,1.0);
      tone = mix(value, .06+.38*value, lightTheme);
    }`;
  const fragment = `
    precision mediump float;
    varying float tone;
    void main() {
      if (distance(gl_PointCoord, vec2(.5)) > .5) discard;
      gl_FragColor = vec4(vec3(tone),1.0);
    }`;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) return;
    gl.attachShader(program,shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) return;
  gl.useProgram(program);
  const particles = ravenParticles();
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,particles,gl.STATIC_DRAW);
  for (const [name,size,offset] of [['folded',3,0],['lifted',3,3],['shade',1,6]]) {
    const attribute = gl.getAttribLocation(program,name);
    gl.enableVertexAttribArray(attribute);
    gl.vertexAttribPointer(attribute,size,gl.FLOAT,false,28,offset*4);
  }
  gl.enable(gl.DEPTH_TEST);
  const uniform = {};
  for (const name of ['morph','yaw','pitch','aspect','pixelScale','lightTheme'])
    uniform[name] = gl.getUniformLocation(program,name);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let visible=false, frame=0, last=0, elapsed=0, targetX=0, targetY=0, x=0, y=0;
  function request() {
    if (visible && !document.hidden && !frame && !gl.isContextLost()) frame=requestAnimationFrame(draw);
  }
  function draw(now) {
    frame=0;
    if (!visible || document.hidden || gl.isContextLost()) { last=0; return; }
    const moving=!motion.matches && !document.documentElement.classList.contains('motion-paused');
    const dt=last ? Math.min((now-last)/1000,.05) : 0;
    last=moving ? now : 0;
    if (moving) {
      elapsed+=dt;
      const ease=1-Math.exp(-5*dt);
      x+=(targetX-x)*ease;
      y+=(targetY-y)*ease;
    }
    const ratio=Math.min(devicePixelRatio || 1,2);
    const w=Math.max(1,Math.round(stage.clientWidth*ratio)), h=Math.max(1,Math.round(stage.clientHeight*ratio));
    if (canvas.width!==w || canvas.height!==h) { canvas.width=w; canvas.height=h; }
    gl.viewport(0,0,w,h);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const phase=(1-Math.cos(elapsed*.70))*.5;
    gl.uniform1f(uniform.morph,.16+.84*phase);
    gl.uniform1f(uniform.yaw,-.66+.42*Math.sin(elapsed*.43)+x*.92);
    gl.uniform1f(uniform.pitch,-.19+y*.34);
    gl.uniform1f(uniform.aspect,w/h);
    gl.uniform1f(uniform.pixelScale,Math.max(1.35,stage.clientHeight*.0041)*ratio);
    gl.uniform1f(uniform.lightTheme,document.documentElement.dataset.theme==='light'?1:0);
    gl.drawArrays(gl.POINTS,0,particles.length/7);
    stage.classList.add('particles-ready');
    if (moving) request();
  }
  stage.addEventListener('pointermove',event=>{
    if(event.pointerType==='touch') return;
    const box=stage.getBoundingClientRect();
    targetX=2*(event.clientX-box.left)/box.width-1;
    targetY=2*(event.clientY-box.top)/box.height-1;
  });
  stage.addEventListener('pointerleave',()=>{targetX=targetY=0;});
  canvas.addEventListener('webglcontextlost',()=>stage.classList.remove('particles-ready'));
  new ResizeObserver(request).observe(stage);
  new IntersectionObserver(([entry])=>{ visible=entry.isIntersecting; last=0; request(); }).observe(stage);
  new MutationObserver(request).observe(document.documentElement,{attributes:true,attributeFilter:['class','data-theme']});
  motion.addEventListener('change',request);
  document.addEventListener('visibilitychange',()=>{last=0;request();});
})();
