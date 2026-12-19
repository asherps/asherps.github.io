// Gentle falling-leaf background. Hand-drawn vector leaves in muted
// greens and ambers, drifting slowly behind the content.
(function () {
  const canvas = document.getElementById('leaf-canvas');
  if (!canvas) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const ctx = canvas.getContext('2d');
  const DPR = Math.min(window.devicePixelRatio || 1, 2);

  function resize() {
    canvas.width = window.innerWidth * DPR;
    canvas.height = window.innerHeight * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  const PALETTE = [
    'rgba(94, 132, 102, 0.5)',   // sage
    'rgba(46, 94, 63, 0.4)',     // forest
    'rgba(168, 117, 77, 0.45)',  // amber-brown
    'rgba(138, 90, 56, 0.4)',    // chestnut
    'rgba(122, 138, 86, 0.45)',  // olive
  ];

  // Pre-render each leaf shape once: a simple two-curve leaf with a midrib.
  const spriteCache = new Map();
  function leafSprite(color, size) {
    const key = color + size;
    if (spriteCache.has(key)) return spriteCache.get(key);
    const s = document.createElement('canvas');
    const pad = 4;
    s.width = (size + pad * 2) * DPR;
    s.height = (size + pad * 2) * DPR;
    const c = s.getContext('2d');
    c.setTransform(DPR, 0, 0, DPR, 0, 0);
    c.translate(pad + size / 2, pad + size / 2);

    const half = size / 2;
    c.beginPath();
    c.moveTo(0, -half);
    c.bezierCurveTo(half * 0.9, -half * 0.45, half * 0.7, half * 0.5, 0, half);
    c.bezierCurveTo(-half * 0.7, half * 0.5, -half * 0.9, -half * 0.45, 0, -half);
    c.fillStyle = color;
    c.fill();

    // midrib
    c.beginPath();
    c.moveTo(0, -half * 0.85);
    c.lineTo(0, half * 0.85);
    c.strokeStyle = 'rgba(250, 248, 243, 0.55)';
    c.lineWidth = 0.8;
    c.stroke();

    spriteCache.set(key, s);
    return s;
  }

  function rand(a, b) {
    return a + Math.random() * (b - a);
  }

  class Leaf {
    constructor(initial) {
      this.reset(initial);
    }

    reset(initial) {
      this.size = Math.round(rand(10, 22));
      this.color = PALETTE[Math.floor(Math.random() * PALETTE.length)];
      this.sprite = leafSprite(this.color, this.size);
      this.x = rand(0, window.innerWidth);
      this.y = initial ? rand(0, window.innerHeight) : -this.size - rand(0, 80);
      this.fall = rand(14, 32);            // px/s — slow drift
      this.swayAmp = rand(12, 36);
      this.swayFreq = rand(0.2, 0.5);
      this.phase = rand(0, Math.PI * 2);
      this.rot = rand(0, Math.PI * 2);
      this.rotSpeed = rand(-0.5, 0.5);
      this.t = 0;
    }

    update(dt) {
      this.t += dt;
      this.y += this.fall * dt;
      this.rot += this.rotSpeed * dt;
      if (this.y > window.innerHeight + this.size) this.reset(false);
    }

    draw() {
      const sway = Math.sin(this.t * this.swayFreq * Math.PI * 2 + this.phase) * this.swayAmp;
      const w = this.sprite.width / DPR;
      ctx.save();
      ctx.translate(this.x + sway, this.y);
      ctx.rotate(this.rot + Math.sin(this.t * this.swayFreq * Math.PI + this.phase) * 0.4);
      ctx.drawImage(this.sprite, -w / 2, -w / 2, w, w);
      ctx.restore();
    }
  }

  const COUNT = Math.min(18, Math.max(10, Math.floor(window.innerWidth / 90)));
  const leaves = [];
  for (let i = 0; i < COUNT; i++) leaves.push(new Leaf(true));

  let last = performance.now();
  let running = true;

  document.addEventListener('visibilitychange', function () {
    running = !document.hidden;
    if (running) {
      last = performance.now();
      requestAnimationFrame(frame);
    }
  });

  function frame(now) {
    if (!running) return;
    const dt = Math.min((now - last) / 1000, 1 / 20);
    last = now;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (const leaf of leaves) leaf.update(dt);
    for (const leaf of leaves) leaf.draw();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
